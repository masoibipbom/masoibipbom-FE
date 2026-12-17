import type { Cutscene } from '../protocol/generated/Cutscene'
import type { PhaseView } from '../protocol/generated/PhaseView'

const CUTSCENE_SET: Record<Cutscene, true> = {
  night_falls: true,
  dawn_no_death: true,
  dawn_deaths: true,
  lynch: true,
  no_lynch: true,
  hunter_shot: true,
  cupid_pair: true,
  lover_died: true,
  holy_water: true,
  win_werewolves: true,
  win_village: true,
  win_lovers: true,
  win_fool: true,
  win_piper: true,
  win_headhunter: true,
  no_winner: true,
}

export const CUTSCENE_IDS: readonly Cutscene[] = Object.keys(CUTSCENE_SET).filter(
  (key): key is Cutscene => key in CUTSCENE_SET,
)

export const CUTSCENE_WATCHDOG_MS = 20_000
export const CUTSCENE_FADE_SECS = 0.9

export function shouldFadeOut(currentTime: number, duration: number, fadeSecs: number): boolean {
  if (!Number.isFinite(duration) || duration <= 0) {
    return false
  }
  return duration - currentTime <= fadeSecs
}

export function cutsceneUrl(id: Cutscene): string {
  return `/cutscenes/${id}.mp4`
}

export const CAPTION_SECS = 3

export function cutsceneCaption(id: Cutscene, phase: PhaseView | null): string | null {
  if (id !== 'night_falls' || phase?.kind !== 'night' || phase.night === null) {
    return null
  }
  return `Đêm thứ ${phase.night}`
}
