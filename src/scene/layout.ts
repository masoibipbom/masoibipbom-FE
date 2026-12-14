export type Placement = {
  readonly x: number
  readonly z: number
  readonly facing: number
}

export const SEAT_SPACING = 1.25
export const MIN_CIRCLE_RADIUS = 2.2

export function circleRadius(count: number): number {
  return Math.max(MIN_CIRCLE_RADIUS, (count * SEAT_SPACING) / (2 * Math.PI))
}

function facingCenter(x: number, z: number): number {
  return Math.atan2(-x, -z)
}

export function seatPlacements(count: number, radius: number): Placement[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count
    const x = radius * Math.cos(angle)
    const z = radius * Math.sin(angle)
    return { x, z, facing: facingCenter(x, z) }
  })
}

export function standingPlacements(count: number, radius: number): Placement[] {
  const distance = radius + 1.8
  return Array.from({ length: count }, (_, index) => {
    const x = (index - (count - 1) / 2) * 1.2
    const z = -distance
    return { x, z, facing: facingCenter(x, z) }
  })
}

export function cameraDistance(
  aspect: number,
  verticalFovDeg: number,
  halfWidth: number,
  halfHeight: number,
): number {
  const verticalHalf = (verticalFovDeg * Math.PI) / 360
  const horizontalHalf = Math.atan(Math.tan(verticalHalf) * aspect)
  return Math.max(halfWidth / Math.tan(horizontalHalf), halfHeight / Math.tan(verticalHalf))
}

export type Prop = {
  readonly kind: 'house' | 'tree'
  readonly x: number
  readonly z: number
  readonly rotation: number
  readonly scale: number
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function villageProps(seed: number, houses: number, trees: number): Prop[] {
  const random = seededRandom(seed)
  const props: Prop[] = []
  for (let index = 0; index < houses; index += 1) {
    const angle = (index / houses) * 2 * Math.PI + (random() - 0.5) * 0.3
    const radius = 9 + random() * 2.5
    const x = radius * Math.cos(angle)
    const z = radius * Math.sin(angle)
    props.push({
      kind: 'house',
      x,
      z,
      rotation: facingCenter(x, z),
      scale: 0.9 + random() * 0.4,
    })
  }
  for (let index = 0; index < trees; index += 1) {
    const angle = random() * 2 * Math.PI
    const radius = 12.5 + random() * 8
    props.push({
      kind: 'tree',
      x: radius * Math.cos(angle),
      z: radius * Math.sin(angle),
      rotation: random() * Math.PI * 2,
      scale: 0.8 + random() * 0.7,
    })
  }
  return props
}
