import type { Cutscene } from '../protocol/generated/Cutscene'

const CUTSCENE_SET: Record<Cutscene, true> = {
  night_falls: true,
  dawn_no_death: true,
  dawn_deaths: true,
  lynch: true,
  no_lynch: true,
  hunter_shot: true,
  cupid_pair: true,
  lover_died: true,
  win_werewolves: true,
  win_village: true,
  win_lovers: true,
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
