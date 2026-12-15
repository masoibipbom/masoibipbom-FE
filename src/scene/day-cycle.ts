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

export const DAY_CYCLE_SECS = 45
export const DAY_PERIODS = ['morning', 'afternoon', 'evening', 'late_night'] as const
export type DayPeriod = (typeof DAY_PERIODS)[number]
export const PERIOD_HOLD_SHARE = 0.6

export type CycleBlend = {
  readonly from: DayPeriod
  readonly to: DayPeriod
  readonly t: number
}

function smoothstep(t: number): number {
  const k = Math.min(1, Math.max(0, t))
  return k * k * (3 - 2 * k)
}

export function cycleBlend(elapsedSecs: number): CycleBlend {
  const count = DAY_PERIODS.length
  const periodSecs = DAY_CYCLE_SECS / count
  const wrapped = ((elapsedSecs % DAY_CYCLE_SECS) + DAY_CYCLE_SECS) % DAY_CYCLE_SECS
  const position = wrapped / periodSecs
  const index = Math.floor(position) % count
  const within = position - Math.floor(position)
  const t =
    within <= PERIOD_HOLD_SHARE
      ? 0
      : smoothstep((within - PERIOD_HOLD_SHARE) / (1 - PERIOD_HOLD_SHARE))
  return {
    from: DAY_PERIODS[index] ?? 'morning',
    to: DAY_PERIODS[(index + 1) % count] ?? 'morning',
    t,
  }
}

export function stepDaylight(current: number, target: number, deltaSecs: number): number {
  const step = deltaSecs / DAYLIGHT_TRANSITION_SECS
  if (current < target) {
    return Math.min(target, current + step)
  }
  return Math.max(target, current - step)
}
