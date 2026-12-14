import type { PhaseKindView } from '../protocol/generated/PhaseKindView'

const DAY_PHASES: ReadonlySet<PhaseKindView> = new Set([
  'dawn',
  'hunter_shot',
  'discussion',
  'vote',
  'game_over',
])

export const DAYLIGHT_TRANSITION_SECS = 3

export function isDaytime(kind: PhaseKindView | undefined): boolean {
  return kind !== undefined && DAY_PHASES.has(kind)
}

export function stepDaylight(current: number, target: number, deltaSecs: number): number {
  const step = deltaSecs / DAYLIGHT_TRANSITION_SECS
  if (current < target) {
    return Math.min(target, current + step)
  }
  return Math.max(target, current - step)
}
