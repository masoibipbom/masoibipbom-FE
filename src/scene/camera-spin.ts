export const SPIN_DAMPING = 3.5
export const SPIN_MIN_SPEED = 0.02
export const SPIN_START_PX = 8
export const SPIN_SAMPLE_MS = 100
export const RESET_SECS = 0.8
export const DRIFT_TURN_SECS = 120
export const DRIFT_RAMP_SECS = 2

const DRIFT_SPEED = -(2 * Math.PI) / DRIFT_TURN_SECS

export type Spin = {
  angle: number
  velocity: number
  dragging: boolean
}

export const cameraSpin: Spin = { angle: 0, velocity: 0, dragging: false }

export function spinPerPixel(width: number): number {
  return Math.PI / Math.max(1, width)
}

export type DragAxis = 'spin' | 'tilt'

export function dragAxis(dx: number, dy: number): DragAxis | null {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SPIN_START_PX) {
    return null
  }
  return Math.abs(dx) > Math.abs(dy) ? 'spin' : 'tilt'
}

export function coast(
  angle: number,
  velocity: number,
  deltaSecs: number,
): { angle: number; velocity: number } {
  const next = velocity * Math.exp(-SPIN_DAMPING * deltaSecs)
  const moved = (velocity - next) / SPIN_DAMPING
  return { angle: angle + moved, velocity: Math.abs(next) < SPIN_MIN_SPEED ? 0 : next }
}

export function driftSpeed(speed: number, drifting: boolean, deltaSecs: number): number {
  const step = (Math.abs(DRIFT_SPEED) * deltaSecs) / DRIFT_RAMP_SECS
  return drifting ? Math.max(DRIFT_SPEED, speed - step) : Math.min(0, speed + step)
}

export function stopSpin(): void {
  cameraSpin.angle = 0
  cameraSpin.velocity = 0
  cameraSpin.dragging = false
}
