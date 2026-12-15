export const SPIN_DAMPING = 3.5
export const SPIN_MIN_SPEED = 0.02
export const SPIN_START_PX = 8
export const SPIN_SAMPLE_MS = 100
export const RESET_SECS = 0.8

export type Spin = {
  angle: number
  velocity: number
  dragging: boolean
}

export const cameraSpin: Spin = { angle: 0, velocity: 0, dragging: false }

export function spinPerPixel(width: number): number {
  return Math.PI / Math.max(1, width)
}

export function isHorizontalSwipe(dx: number, dy: number): boolean {
  return Math.abs(dx) >= SPIN_START_PX && Math.abs(dx) > Math.abs(dy)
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

export function stopSpin(): void {
  cameraSpin.angle = 0
  cameraSpin.velocity = 0
  cameraSpin.dragging = false
}
