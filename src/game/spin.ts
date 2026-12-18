export const WHEEL_RADIUS = 100
export const SPIN_TURNS = 4
export const MAX_WHEEL_LABEL = 11

export type WheelSegment = {
  readonly id: string
  readonly start: number
  readonly end: number
  readonly center: number
}

export function wheelSegments(ids: readonly string[]): readonly WheelSegment[] {
  const size = ids.length === 0 ? 360 : 360 / ids.length
  return ids.map((id, index) => ({
    id,
    start: index * size,
    end: (index + 1) * size,
    center: (index + 0.5) * size,
  }))
}

function modulo(value: number, base: number): number {
  return ((value % base) + base) % base
}

export function restingRotation(center: number): number {
  return modulo(-center, 360)
}

export function landingRotation(current: number, center: number, turns = SPIN_TURNS): number {
  const offset = modulo(restingRotation(center) - current, 360)
  return current + turns * 360 + offset
}

export function pointOnWheel(angle: number, radius = WHEEL_RADIUS): { x: number; y: number } {
  const radians = (angle * Math.PI) / 180
  return { x: radius * Math.sin(radians), y: -radius * Math.cos(radians) }
}

export function segmentPath(segment: WheelSegment, radius = WHEEL_RADIUS): string {
  const from = pointOnWheel(segment.start, radius)
  const to = pointOnWheel(segment.end, radius)
  const large = segment.end - segment.start > 180 ? 1 : 0
  return `M 0 0 L ${from.x} ${from.y} A ${radius} ${radius} 0 ${large} 1 ${to.x} ${to.y} Z`
}

export function wheelLabel(name: string): string {
  const letters = [...name]
  return letters.length <= MAX_WHEEL_LABEL
    ? name
    : `${letters.slice(0, MAX_WHEEL_LABEL - 1).join('')}…`
}

export function resultKey(result: readonly string[] | null): string | null {
  return result === null ? null : result.join('|')
}
