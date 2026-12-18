import type { PhaseKindView } from '../protocol/generated/PhaseKindView'
import type { WinnerView } from '../protocol/generated/WinnerView'
import { isDaytime } from '../scene/day-cycle'

export type SfxKind = 'tap' | 'confirm' | 'danger' | 'chat'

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
  chat: [
    { wave: 'sine', fromHz: 1320, toHz: 1320, durationSecs: 0.06, gain: 0.08 },
    { wave: 'sine', fromHz: 1760, toHz: 1700, durationSecs: 0.12, gain: 0.07 },
  ],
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

export type MusicTrack =
  | 'loading'
  | 'room'
  | 'night'
  | 'day'
  | 'win_village'
  | 'win_werewolves'
  | 'win_lovers'
  | 'win_fool'

export const MUSIC_TRACKS: Readonly<Record<MusicTrack, string>> = {
  loading: '/music/loading.mp3',
  room: '/music/room.mp3',
  night: '/music/night.mp3',
  day: '/music/day.mp3',
  win_village: '/music/win_villager.mp3',
  win_werewolves: '/music/win_werewolves.m4a',
  win_lovers: '/music/win_cupid.mp3',
  win_fool: '/music/win_fool.mp3',
}

const WIN_TRACKS: Readonly<Record<WinnerView, MusicTrack>> = {
  village: 'win_village',
  werewolves: 'win_werewolves',
  lovers: 'win_lovers',
  fool: 'win_fool',
  piper: 'win_fool',
  headhunter: 'win_fool',
}

const AFTER_CUTSCENE: ReadonlySet<MusicTrack> = new Set(Object.values(WIN_TRACKS))

const FROM_START: ReadonlySet<MusicTrack> = new Set<MusicTrack>([
  'loading',
  'room',
  ...AFTER_CUTSCENE,
])

export const MUSIC_VOLUME = 0.35
export const MUSIC_DUCK = 0.15
export const MUSIC_FADE_SECS = 1

export function musicTrackFor(
  kind: PhaseKindView | undefined,
  winner: WinnerView | null | undefined,
): MusicTrack {
  if (kind === undefined || kind === 'lobby') {
    return 'room'
  }
  if (kind === 'game_over' && winner) {
    return WIN_TRACKS[winner]
  }
  return isDaytime(kind) ? 'day' : 'night'
}

export function screenTrack(
  inRoom: boolean,
  roomReady: boolean,
  roomTrack: MusicTrack,
): MusicTrack {
  return inRoom && roomReady ? roomTrack : 'loading'
}

export function musicLevel(track: MusicTrack, enabled: boolean, ducked: boolean): number {
  if (!enabled) {
    return 0
  }
  if (!ducked) {
    return MUSIC_VOLUME
  }
  return AFTER_CUTSCENE.has(track) ? 0 : MUSIC_VOLUME * MUSIC_DUCK
}

export function startsFromBeginning(track: MusicTrack): boolean {
  return FROM_START.has(track)
}
