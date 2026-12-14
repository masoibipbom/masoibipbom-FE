import {
  MUSIC_FADE_SECS,
  MUSIC_TRACKS,
  type MusicTrack,
  SFX_TONES,
  type SfxKind,
  musicMix,
} from './sounds'

type Music = {
  readonly element: HTMLAudioElement
  readonly source: MediaElementAudioSourceNode
  readonly gain: GainNode
}

type Route = {
  readonly source: MediaElementAudioSourceNode
  readonly gain: GainNode
}

type Graph = {
  readonly context: AudioContext
  readonly music: Readonly<Record<MusicTrack, Music>>
}

export type AudioEngine = {
  setEnabled(enabled: boolean): void
  setMusic(track: MusicTrack, ducked: boolean): void
  playSfx(kind: SfxKind): void
  attachVideo(element: HTMLVideoElement | null): void
  setVideoLevel(level: number, fadeSecs: number): void
  dispose(): void
}

function routeVideo(context: AudioContext, element: HTMLVideoElement): Route | null {
  try {
    const source = context.createMediaElementSource(element)
    const gain = context.createGain()
    source.connect(gain).connect(context.destination)
    return { source, gain }
  } catch {
    return null
  }
}

const TRACKS: readonly MusicTrack[] = ['night', 'day']

function createMusic(context: AudioContext, track: MusicTrack): Music {
  const element = new Audio(MUSIC_TRACKS[track])
  element.loop = true
  element.preload = 'auto'
  element.addEventListener('error', () => element.pause())
  const source = context.createMediaElementSource(element)
  const gain = context.createGain()
  gain.gain.value = 0
  source.connect(gain).connect(context.destination)
  return { element, source, gain }
}

export function createAudioEngine(): AudioEngine {
  let graph: Graph | null = null
  let enabled = false
  let track: MusicTrack = 'night'
  let ducked = false
  let video: HTMLVideoElement | null = null
  let videoRoute: Route | null = null

  function ensureGraph(): Graph | null {
    if (graph !== null) {
      return graph
    }
    if (typeof AudioContext === 'undefined') {
      return null
    }
    const context = new AudioContext()
    graph = {
      context,
      music: { night: createMusic(context, 'night'), day: createMusic(context, 'day') },
    }
    if (video !== null) {
      videoRoute = routeVideo(context, video)
    }
    return graph
  }

  function applyMix(): void {
    if (graph === null) {
      return
    }
    const mix = musicMix(track, enabled, ducked)
    const now = graph.context.currentTime
    for (const name of TRACKS) {
      graph.music[name].gain.gain.setTargetAtTime(mix[name], now, MUSIC_FADE_SECS / 3)
    }
  }

  return {
    setEnabled(next) {
      enabled = next
      if (!next) {
        if (graph !== null) {
          applyMix()
          for (const name of TRACKS) {
            graph.music[name].element.pause()
          }
        }
        return
      }
      const current = ensureGraph()
      if (current === null) {
        return
      }
      void current.context.resume().catch(() => undefined)
      for (const name of TRACKS) {
        current.music[name].element.play().catch(() => undefined)
      }
      applyMix()
    },
    setMusic(nextTrack, nextDucked) {
      track = nextTrack
      ducked = nextDucked
      applyMix()
    },
    playSfx(kind) {
      if (!enabled || graph === null) {
        return
      }
      const { context } = graph
      let at = context.currentTime
      for (const tone of SFX_TONES[kind]) {
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        oscillator.type = tone.wave
        oscillator.frequency.setValueAtTime(tone.fromHz, at)
        oscillator.frequency.exponentialRampToValueAtTime(tone.toHz, at + tone.durationSecs)
        gain.gain.setValueAtTime(tone.gain, at)
        gain.gain.exponentialRampToValueAtTime(0.0001, at + tone.durationSecs)
        oscillator.connect(gain).connect(context.destination)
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
        videoRoute = routeVideo(graph.context, element)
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
    dispose() {
      enabled = false
      videoRoute?.source.disconnect()
      videoRoute?.gain.disconnect()
      videoRoute = null
      video = null
      if (graph === null) {
        return
      }
      for (const name of TRACKS) {
        const music = graph.music[name]
        music.element.pause()
        music.element.removeAttribute('src')
        music.element.load()
        music.source.disconnect()
        music.gain.disconnect()
      }
      void graph.context.close().catch(() => undefined)
      graph = null
    },
  }
}
