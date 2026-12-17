import {
  MUSIC_FADE_SECS,
  MUSIC_TRACKS,
  type MusicTrack,
  SFX_TONES,
  type SfxKind,
  musicLevel,
  startsFromBeginning,
} from './sounds'

type Deck = {
  readonly element: HTMLAudioElement
  readonly source: MediaElementAudioSourceNode
  readonly gain: GainNode
  track: MusicTrack | null
  pauseTimer: number | null
}

type Route = {
  readonly source: MediaElementAudioSourceNode
  readonly gain: GainNode
}

type Graph = {
  readonly context: AudioContext
  readonly music: GainNode
  readonly sfx: GainNode
  readonly decks: readonly [Deck, Deck]
}

export type Volumes = {
  readonly music: number
  readonly sfx: number
}

export function volumeGain(volume: number): number {
  const clamped = Math.min(1, Math.max(0, volume))
  return clamped * clamped
}

export type AudioEngine = {
  setEnabled(enabled: boolean): void
  setMusic(track: MusicTrack, ducked: boolean): void
  playSfx(kind: SfxKind): void
  attachVideo(element: HTMLVideoElement | null): void
  setVideoLevel(level: number, fadeSecs: number): void
  setVolumes(volumes: Volumes): void
  dispose(): void
}

function routeVideo(context: AudioContext, element: HTMLVideoElement, bus: GainNode): Route | null {
  try {
    const source = context.createMediaElementSource(element)
    const gain = context.createGain()
    source.connect(gain).connect(bus)
    return { source, gain }
  } catch {
    return null
  }
}

function silentWavUrl(): string {
  const bytes = new Uint8Array(46)
  const view = new DataView(bytes.buffer)
  const text = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index += 1) {
      view.setUint8(offset + index, value.charCodeAt(index))
    }
  }
  text(0, 'RIFF')
  view.setUint32(4, bytes.length - 8, true)
  text(8, 'WAVE')
  text(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, 8000, true)
  view.setUint32(28, 8000, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  text(36, 'data')
  view.setUint32(40, 2, true)
  bytes[44] = 128
  bytes[45] = 128
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...bytes))}`
}

function createDeck(context: AudioContext, bus: GainNode): Deck {
  const element = new Audio()
  element.loop = true
  element.preload = 'auto'
  element.addEventListener('error', () => element.pause())
  const source = context.createMediaElementSource(element)
  const gain = context.createGain()
  gain.gain.value = 0
  source.connect(gain).connect(bus)
  return { element, source, gain, track: null, pauseTimer: null }
}

function clearPause(deck: Deck): void {
  if (deck.pauseTimer !== null) {
    window.clearTimeout(deck.pauseTimer)
    deck.pauseTimer = null
  }
}

function fadeTo(context: AudioContext, deck: Deck, level: number): void {
  const now = context.currentTime
  deck.gain.gain.cancelScheduledValues(now)
  deck.gain.gain.setTargetAtTime(level, now, MUSIC_FADE_SECS / 3)
}

function fadeOut(context: AudioContext, deck: Deck): void {
  fadeTo(context, deck, 0)
  if (deck.pauseTimer !== null || deck.element.paused) {
    return
  }
  deck.pauseTimer = window.setTimeout(() => {
    deck.pauseTimer = null
    deck.element.pause()
  }, MUSIC_FADE_SECS * 1000)
}

function spareDeck(decks: readonly [Deck, Deck]): Deck {
  const [first, second] = decks
  if (first.element.paused) {
    return first
  }
  if (second.element.paused) {
    return second
  }
  return first.gain.gain.value <= second.gain.gain.value ? first : second
}

function unlockDeck(deck: Deck, silent: string): void {
  if (deck.track !== null) {
    return
  }
  deck.element.src = silent
  deck.element
    .play()
    .then(() => {
      if (deck.track === null) {
        deck.element.pause()
      }
    })
    .catch(() => undefined)
}

export function createAudioEngine(): AudioEngine {
  let graph: Graph | null = null
  let enabled = false
  let track: MusicTrack = 'menu'
  let ducked = false
  let trackChanged = false
  let video: HTMLVideoElement | null = null
  let videoRoute: Route | null = null
  let silent: string | null = null
  let volumes: Volumes = { music: 1, sfx: 1 }

  function busFor(context: AudioContext, volume: number): GainNode {
    const bus = context.createGain()
    bus.gain.value = volumeGain(volume)
    bus.connect(context.destination)
    return bus
  }

  function ensureGraph(): Graph | null {
    if (graph !== null) {
      return graph
    }
    if (typeof AudioContext === 'undefined') {
      return null
    }
    const context = new AudioContext()
    const music = busFor(context, volumes.music)
    const sfx = busFor(context, volumes.sfx)
    graph = {
      context,
      music,
      sfx,
      decks: [createDeck(context, music), createDeck(context, music)],
    }
    if (video !== null) {
      videoRoute = routeVideo(context, video, music)
    }
    return graph
  }

  function applyMix(): void {
    if (graph === null) {
      return
    }
    const { context, decks } = graph
    const level = musicLevel(track, enabled, ducked)
    let active = decks.find((deck) => deck.track === track) ?? null
    if (level > 0 && active === null) {
      active = spareDeck(decks)
      clearPause(active)
      active.track = track
      active.gain.gain.cancelScheduledValues(context.currentTime)
      active.gain.gain.setValueAtTime(0, context.currentTime)
      active.element.src = MUSIC_TRACKS[track]
    }
    for (const deck of decks) {
      if (deck !== active || level === 0) {
        fadeOut(context, deck)
        continue
      }
      clearPause(deck)
      if (deck.element.paused) {
        if (trackChanged && startsFromBeginning(track)) {
          deck.element.currentTime = 0
        }
        deck.element.play().catch(() => undefined)
      }
      trackChanged = false
      fadeTo(context, deck, level)
    }
  }

  return {
    setEnabled(next) {
      enabled = next
      if (!next) {
        if (graph !== null) {
          for (const deck of graph.decks) {
            clearPause(deck)
            deck.gain.gain.cancelScheduledValues(graph.context.currentTime)
            deck.gain.gain.setValueAtTime(0, graph.context.currentTime)
            deck.element.pause()
          }
        }
        return
      }
      const current = ensureGraph()
      if (current === null) {
        return
      }
      void current.context.resume().catch(() => undefined)
      applyMix()
      silent ??= silentWavUrl()
      for (const deck of current.decks) {
        unlockDeck(deck, silent)
      }
    },
    setMusic(nextTrack, nextDucked) {
      trackChanged ||= nextTrack !== track
      track = nextTrack
      ducked = nextDucked
      applyMix()
    },
    playSfx(kind) {
      if (!enabled || graph === null || volumes.sfx <= 0) {
        return
      }
      const { context, sfx } = graph
      let at = context.currentTime
      for (const tone of SFX_TONES[kind]) {
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        oscillator.type = tone.wave
        oscillator.frequency.setValueAtTime(tone.fromHz, at)
        oscillator.frequency.exponentialRampToValueAtTime(tone.toHz, at + tone.durationSecs)
        gain.gain.setValueAtTime(tone.gain, at)
        gain.gain.exponentialRampToValueAtTime(0.0001, at + tone.durationSecs)
        oscillator.connect(gain).connect(sfx)
        oscillator.addEventListener('ended', () => {
          oscillator.disconnect()
          gain.disconnect()
        })
        oscillator.start(at)
        oscillator.stop(at + tone.durationSecs)
        at += tone.durationSecs
      }
    },
    attachVideo(element) {
      if (element === video) {
        return
      }
      videoRoute?.source.disconnect()
      videoRoute?.gain.disconnect()
      videoRoute = null
      video = element
      if (graph !== null && element !== null) {
        videoRoute = routeVideo(graph.context, element, graph.music)
      }
    },
    setVideoLevel(level, fadeSecs) {
      if (graph === null || videoRoute === null) {
        return
      }
      if (enabled) {
        void graph.context.resume().catch(() => undefined)
      }
      const param = videoRoute.gain.gain
      const now = graph.context.currentTime
      param.cancelScheduledValues(now)
      if (fadeSecs <= 0) {
        param.setValueAtTime(level, now)
      } else {
        param.setTargetAtTime(level, now, fadeSecs / 3)
      }
    },
    setVolumes(next) {
      volumes = next
      if (graph === null) {
        return
      }
      const now = graph.context.currentTime
      graph.music.gain.setValueAtTime(volumeGain(next.music), now)
      graph.sfx.gain.setValueAtTime(volumeGain(next.sfx), now)
    },
    dispose() {
      enabled = false
      videoRoute?.source.disconnect()
      videoRoute?.gain.disconnect()
      videoRoute = null
      video = null
      if (graph === null) {
        return
      }
      for (const deck of graph.decks) {
        clearPause(deck)
        deck.element.pause()
        deck.element.removeAttribute('src')
        deck.element.load()
        deck.source.disconnect()
        deck.gain.disconnect()
      }
      graph.music.disconnect()
      graph.sfx.disconnect()
      void graph.context.close().catch(() => undefined)
      graph = null
    },
  }
}
