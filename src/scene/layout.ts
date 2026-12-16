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

export function facingCenter(x: number, z: number): number {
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

export type PropKind = 'house' | 'tree' | 'rock' | 'lantern' | 'fence' | 'cart' | 'bench' | 'well'

export type Prop = {
  readonly kind: PropKind
  readonly variant: number
  readonly x: number
  readonly z: number
  readonly rotation: number
  readonly scale: number
}

export type VillageCounts = {
  readonly houses: number
  readonly trees: number
  readonly rocks: number
  readonly lanterns: number
}

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export const CAMERA_GAP_HALF_ANGLE = 1

const CAMERA_SIDE_ANGLE = Math.PI / 2
const OPEN_ARC = 2 * Math.PI - 2 * CAMERA_GAP_HALF_ANGLE

export function arcAngle(fraction: number): number {
  return CAMERA_SIDE_ANGLE + CAMERA_GAP_HALF_ANGLE + fraction * OPEN_ARC
}

const HOUSE_RADII = [9.6, 12.6, 14, 11.4, 11, 13.8, 12.2, 14.6] as const

export function villageProps(seed: number, counts: VillageCounts): Prop[] {
  const random = seededRandom(seed)
  const variant = () => Math.floor(random() * 4)
  const props: Prop[] = []
  for (let index = 0; index < counts.houses; index += 1) {
    const angle = arcAngle((index + 0.5) / counts.houses) + (random() - 0.5) * 0.15
    const base = HOUSE_RADII[index % HOUSE_RADII.length] ?? HOUSE_RADII[0]
    const radius = base + (random() - 0.5) * 0.4
    const x = radius * Math.cos(angle)
    const z = radius * Math.sin(angle)
    props.push({
      kind: 'house',
      variant: variant(),
      x,
      z,
      rotation: facingCenter(x, z),
      scale: 1.8,
    })
  }
  for (let index = 0; index < counts.lanterns; index += 1) {
    const angle = arcAngle((index + 0.5) / counts.lanterns)
    const x = 6.5 * Math.cos(angle)
    const z = 6.5 * Math.sin(angle)
    props.push({ kind: 'lantern', variant: 0, x, z, rotation: 0, scale: 1.4 })
  }
  for (let index = 0; index < counts.trees; index += 1) {
    const angle = arcAngle(random())
    const radius = 12.5 + random() * 8
    props.push({
      kind: 'tree',
      variant: variant(),
      x: radius * Math.cos(angle),
      z: radius * Math.sin(angle),
      rotation: random() * Math.PI * 2,
      scale: 1.4 + random() * 0.8,
    })
  }
  for (let index = 0; index < counts.rocks; index += 1) {
    const angle = arcAngle(random())
    const radius = 7.5 + random() * 6
    props.push({
      kind: 'rock',
      variant: variant(),
      x: radius * Math.cos(angle),
      z: radius * Math.sin(angle),
      rotation: random() * Math.PI * 2,
      scale: 0.8 + random() * 0.6,
    })
  }
  return props
}

function onArc(fraction: number, radius: number, kind: PropKind, scale: number): Prop {
  const angle = arcAngle(fraction)
  const x = radius * Math.cos(angle)
  const z = radius * Math.sin(angle)
  return { kind, variant: 0, x, z, rotation: facingCenter(x, z) + Math.PI / 2, scale }
}

export const FENCE_RADIUS = 10.5
export const FENCE_SCALE = 1.8

export function villageExtras(houses: number): Prop[] {
  const props: Prop[] = []
  const step = FENCE_SCALE / FENCE_RADIUS / OPEN_ARC
  for (const gap of [2, 4, 6]) {
    const center = gap / houses
    props.push(onArc(center - step / 2, FENCE_RADIUS, 'fence', FENCE_SCALE))
    props.push(onArc(center + step / 2, FENCE_RADIUS, 'fence', FENCE_SCALE))
  }
  props.push(onArc(0.25, 9.3, 'bench', 1.8))
  props.push(onArc(0.375, 7.3, 'bench', 1.8))
  props.push(onArc(0.75, 9.2, 'cart', 1.8))
  const well = onArc(0.5, 9, 'well', 1)
  props.push({ ...well, rotation: facingCenter(well.x, well.z) })
  return props
}

export type Scatter = {
  readonly x: number
  readonly z: number
  readonly rotation: number
  readonly scale: number
  readonly variant: number
}

export function groundScatter(
  seed: number,
  count: number,
  minRadius: number,
  maxRadius: number,
): Scatter[] {
  const random = seededRandom(seed)
  return Array.from({ length: count }, () => {
    const angle = random() * Math.PI * 2
    const radius = minRadius + Math.sqrt(random()) * (maxRadius - minRadius)
    return {
      x: radius * Math.cos(angle),
      z: radius * Math.sin(angle),
      rotation: random() * Math.PI * 2,
      scale: 0.7 + random() * 0.6,
      variant: Math.floor(random() * 4),
    }
  })
}
