import type { StateView } from '../protocol/generated/StateView'

export function clockOffsetMs(serverTime: string, receivedAt: number): number {
  const server = Date.parse(serverTime)
  return Number.isNaN(server) ? 0 : server - receivedAt
}

export function remainingMs(
  view: Pick<StateView, 'server_time' | 'room' | 'phase'>,
  offsetMs: number,
  now: number,
): number | null {
  const deadline = view.phase.deadline_at
  if (deadline === null) {
    return null
  }
  const deadlineMs = Date.parse(deadline)
  if (Number.isNaN(deadlineMs)) {
    return null
  }
  const reference = view.room.paused !== null ? Date.parse(view.server_time) : now + offsetMs
  if (Number.isNaN(reference)) {
    return null
  }
  return Math.max(0, deadlineMs - reference)
}

export type PhaseClock = {
  readonly remainingMs: number
  readonly waitingCutscene: boolean
}

export function phaseClock(
  view: Pick<StateView, 'server_time' | 'room' | 'phase'>,
  offsetMs: number,
  now: number,
): PhaseClock | null {
  const remaining = remainingMs(view, offsetMs, now)
  if (remaining === null) {
    return null
  }
  const until = view.phase.cutscene_until === null ? NaN : Date.parse(view.phase.cutscene_until)
  const deadline = view.phase.deadline_at === null ? NaN : Date.parse(view.phase.deadline_at)
  if (Number.isNaN(until) || Number.isNaN(deadline)) {
    return { remainingMs: remaining, waitingCutscene: false }
  }
  const phaseLength = Math.max(0, deadline - until)
  if (remaining > phaseLength) {
    return { remainingMs: phaseLength, waitingCutscene: true }
  }
  return { remainingMs: remaining, waitingCutscene: false }
}
