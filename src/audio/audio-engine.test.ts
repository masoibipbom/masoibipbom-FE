import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type AudioEngine, createAudioEngine } from './audio-engine'
import { MUSIC_FADE_SECS, MUSIC_TRACKS, type MusicTrack } from './sounds'

class FakeAudio {
  static created: FakeAudio[] = []
  loop = false
  preload = ''
  paused = true
  currentTime = 0
  private url = ''

  constructor() {
    FakeAudio.created.push(this)
  }

  get src() {
    return this.url
  }

  set src(url: string) {
    this.url = url
    this.paused = true
    this.currentTime = 0
  }

  addEventListener() {}

  play() {
    this.paused = false
    return Promise.resolve()
  }

  pause() {
    this.paused = true
  }
}

function fakeNode() {
  const node = {
    gain: {
      value: 0,
      cancelScheduledValues: () => undefined,
      setValueAtTime: () => undefined,
      setTargetAtTime: () => undefined,
    },
    connect: (next: unknown) => next,
    disconnect: () => undefined,
  }
  return node
}

class FakeAudioContext {
  currentTime = 0
  destination = {}
  createMediaElementSource = fakeNode
  createGain = fakeNode
  resume = () => Promise.resolve()
}

function deckOf(track: MusicTrack): FakeAudio {
  const deck = FakeAudio.created.find((audio) => audio.src === MUSIC_TRACKS[track])
  if (!deck) {
    throw new Error(`chưa có thẻ audio nào phát ${track}`)
  }
  return deck
}

async function turnOnAndUnlock(engine: AudioEngine) {
  engine.setEnabled(true)
  await vi.advanceTimersByTimeAsync(0)
}

function finishFade() {
  vi.advanceTimersByTime(MUSIC_FADE_SECS * 1000)
}

describe('vị trí phát nhạc', () => {
  let engine: AudioEngine

  beforeEach(() => {
    vi.useFakeTimers()
    FakeAudio.created = []
    vi.stubGlobal('window', globalThis)
    vi.stubGlobal('Audio', FakeAudio)
    vi.stubGlobal('AudioContext', FakeAudioContext)
    engine = createAudioEngine()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it.each<MusicTrack>(['room', 'night', 'day', 'win_village'])(
    'tắt rồi bật tiếng thì %s phát tiếp từ chỗ đã tắt',
    (track) => {
      engine.setMusic(track, false)
      engine.setEnabled(true)
      const deck = deckOf(track)
      deck.currentTime = 42
      engine.setEnabled(false)
      expect(deck.paused).toBe(true)
      engine.setEnabled(true)
      expect(deck.paused).toBe(false)
      expect(deck.currentTime).toBe(42)
    },
  )

  it('quay lại nhạc menu sau bài khác thì phát từ đầu', async () => {
    await turnOnAndUnlock(engine)
    const menu = deckOf('room')
    menu.currentTime = 42
    engine.setMusic('night', false)
    finishFade()
    expect(menu.paused).toBe(true)
    engine.setMusic('room', false)
    expect(menu.paused).toBe(false)
    expect(menu.currentTime).toBe(0)
  })

  it('quay lại nhạc menu khi bài cũ chưa tắt hẳn, sau đó tắt rồi bật tiếng thì vẫn phát tiếp', async () => {
    await turnOnAndUnlock(engine)
    const menu = deckOf('room')
    engine.setMusic('night', false)
    engine.setMusic('room', false)
    menu.currentTime = 42
    engine.setEnabled(false)
    engine.setEnabled(true)
    expect(menu.currentTime).toBe(42)
  })

  it('nhạc thắng của ván sau chờ video xong rồi phát từ đầu', async () => {
    engine.setMusic('win_village', false)
    await turnOnAndUnlock(engine)
    const win = deckOf('win_village')
    win.currentTime = 42
    engine.setMusic('room', false)
    finishFade()
    engine.setMusic('win_village', true)
    finishFade()
    expect(win.paused).toBe(true)
    engine.setMusic('win_village', false)
    expect(win.paused).toBe(false)
    expect(win.currentTime).toBe(0)
  })
})
