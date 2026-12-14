export type SfxKind = 'tap' | 'confirm' | 'danger'

export type Tone = {
  readonly wave: OscillatorType
  readonly fromHz: number
  readonly toHz: number
  readonly durationSecs: number
  readonly gain: number
}

export const SFX_TONES: Readonly<Record<SfxKind, readonly Tone[]>> = {
  tap: [{ wave: 'triangle', fromHz: 660, toHz: 440, durationSecs: 0.07, gain: 0.18 }],
  confirm: [
    { wave: 'triangle', fromHz: 520, toHz: 520, durationSecs: 0.08, gain: 0.16 },
    { wave: 'triangle', fromHz: 780, toHz: 780, durationSecs: 0.12, gain: 0.14 },
  ],
  danger: [{ wave: 'sawtooth', fromHz: 220, toHz: 110, durationSecs: 0.18, gain: 0.1 }],
}

export function sfxKindFor(variant: string | undefined): SfxKind {
  switch (variant) {
    case 'primary':
      return 'confirm'
    case 'danger':
      return 'danger'
    default:
      return 'tap'
  }
}

export type MusicTrack = 'night' | 'day'

export const MUSIC_TRACKS: Readonly<Record<MusicTrack, string>> = {
  night: '/music/night.mp3',
  day: '/music/day.mp3',
}

export const MUSIC_VOLUME = 0.35
export const MUSIC_DUCK = 0.15
export const MUSIC_FADE_SECS = 1

export type MusicMix = Readonly<Record<MusicTrack, number>>

export function musicMix(track: MusicTrack, enabled: boolean, ducked: boolean): MusicMix {
  if (!enabled) {
    return { night: 0, day: 0 }
  }
  const level = ducked ? MUSIC_VOLUME * MUSIC_DUCK : MUSIC_VOLUME
  return { night: track === 'night' ? level : 0, day: track === 'day' ? level : 0 }
}
