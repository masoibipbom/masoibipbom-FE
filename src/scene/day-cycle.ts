import type { PhaseKindView } from '../protocol/generated/PhaseKindView'

const DAY_PHASES: ReadonlySet<PhaseKindView> = new Set(['dawn', 'discussion', 'vote', 'game_over'])

export const DAYLIGHT_TRANSITION_SECS = 3

export function isDaytime(kind: PhaseKindView | undefined): boolean {
  return kind !== undefined && DAY_PHASES.has(kind)
}

export const DAY_CYCLE_SECS = 60
export const DAY_PERIODS = ['morning', 'afternoon', 'evening', 'late_night'] as const
export type DayPeriod = (typeof DAY_PERIODS)[number]
const SUNRISE_SHARE = 0.875
const ARC_RADIUS = 16
const HORIZON_SHARE = 0.16

export type CycleBlend = {
  readonly from: DayPeriod
  readonly to: DayPeriod
  readonly t: number
}

export type SkyArc = {
  readonly x: number
  readonly y: number
  readonly strength: number
}

function smoothstep(t: number): number {
  const k = Math.min(1, Math.max(0, t))
  return k * k * (3 - 2 * k)
}

function dayShare(elapsedSecs: number): number {
  const share = (elapsedSecs / DAY_CYCLE_SECS) % 1
  return share < 0 ? share + 1 : share
}

export function cycleBlend(elapsedSecs: number): CycleBlend {
  const count = DAY_PERIODS.length
  const position = dayShare(elapsedSecs) * count
  const index = Math.floor(position) % count
  return {
    from: DAY_PERIODS[index] ?? 'morning',
    to: DAY_PERIODS[(index + 1) % count] ?? 'morning',
    t: position - Math.floor(position),
  }
}

export function skyArc(elapsedSecs: number): SkyArc {
  const sinceSunrise = (dayShare(elapsedSecs) + 1 - SUNRISE_SHARE) % 1
  const along = (sinceSunrise * 2) % 1
  const angle = along * Math.PI
  return {
    x: Math.cos(angle) * ARC_RADIUS,
    y: Math.sin(angle) * ARC_RADIUS,
    strength: smoothstep(Math.min(along, 1 - along) / HORIZON_SHARE),
  }
}

export function stepDaylight(current: number, target: number, deltaSecs: number): number {
  const step = deltaSecs / DAYLIGHT_TRANSITION_SECS
  if (current < target) {
    return Math.min(target, current + step)
  }
  return Math.max(target, current - step)
}
