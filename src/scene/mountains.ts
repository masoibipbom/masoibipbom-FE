import { FOG_FAR } from './camera-path'
import { nearRiver } from './forest-layout'
import { seededRandom } from './layout'
import { GATE_ROADS } from './village-wall'

export type Mountain = {
  readonly x: number
  readonly z: number
  readonly radius: number
  readonly height: number
  readonly far: boolean
}

export type Rgb = readonly [number, number, number]

export type MountainTones = { readonly foot: Rgb; readonly rock: Rgb; readonly peak: Rgb }

export type MountainMesh = {
  readonly positions: Float32Array
  readonly colors: Float32Array
}

const SEED = 20261217
const NEAR_RING = { count: 15, distance: 28, spread: 2, radius: 5, height: 5.5 }
const FAR_RING = { count: 17, distance: 39, spread: 3, radius: 8, height: 10 }
const SIDES = 7
const LEVELS = [
  { height: 0, radius: 1 },
  { height: 0.38, radius: 0.64 },
  { height: 0.72, radius: 0.3 },
  { height: 1, radius: 0 },
] as const
const JITTER = 0.28
const ROAD_GAP = 0.8
const NEAR_OPACITY = 0.6
const FAR_OPACITY = 0.45

const FOGGED_CLARITY = 0.4
const CLEARING_DISTANCE = 12

type Ring = typeof NEAR_RING

export function mountainClarity(fogFar: number): number {
  const share = Math.min(1, Math.max(0, (fogFar - FOG_FAR) / CLEARING_DISTANCE))
  return FOGGED_CLARITY + (1 - FOGGED_CLARITY) * share
}

function ring(shape: Ring, far: boolean, random: () => number): Mountain[] {
  return Array.from({ length: shape.count }, (_, index) => {
    const angle = ((index + random() * 0.5) / shape.count) * Math.PI * 2
    const distance = shape.distance + random() * shape.spread
    return {
      x: distance * Math.cos(angle),
      z: distance * Math.sin(angle),
      radius: shape.radius * (0.85 + random() * 0.3),
      height: shape.height * (0.7 + random() * 0.6),
      far,
    }
  }).filter(
    ({ x, z, radius }) =>
      !nearRiver(x, z, radius * 0.8) &&
      GATE_ROADS.flat().every((point) => Math.hypot(point.x - x, point.z - z) > radius + ROAD_GAP),
  )
}

export function mountains(seed: number = SEED): Mountain[] {
  const random = seededRandom(seed)
  return [...ring(NEAR_RING, false, random), ...ring(FAR_RING, true, random)]
}

export function mountainMesh(
  range: readonly Mountain[],
  tones: MountainTones,
  seed: number = SEED,
): MountainMesh {
  const random = seededRandom(seed)
  const positions: number[] = []
  const colors: number[] = []
  for (const mountain of range) {
    const turn = random() * Math.PI * 2
    const rows = LEVELS.map((level) =>
      Array.from({ length: SIDES }, (_, side) => {
        const angle = turn - (side / SIDES) * Math.PI * 2
        const reach = mountain.radius * level.radius * (1 - JITTER / 2 + random() * JITTER)
        const rise = level.height === 0 || level.height === 1 ? 0 : (random() - 0.5) * JITTER * 0.5
        return [
          mountain.x + reach * Math.cos(angle),
          mountain.height * (level.height + rise),
          mountain.z + reach * Math.sin(angle),
        ] as const
      }),
    )
    const opacity = mountain.far ? FAR_OPACITY : NEAR_OPACITY
    const tone = (level: number): readonly [number, number, number, number] => {
      if (level === 0) {
        return [...tones.foot, 0]
      }
      return [...(mountain.far && level >= 2 ? tones.peak : tones.rock), opacity]
    }
    for (let level = 0; level + 1 < rows.length; level += 1) {
      for (let side = 0; side < SIDES; side += 1) {
        const next = (side + 1) % SIDES
        const corners = [
          [level, side],
          [level, next],
          [level + 1, side],
          [level + 1, side],
          [level, next],
          [level + 1, next],
        ] as const
        const top = level + 2 === rows.length
        for (const [row, column] of top ? corners.slice(0, 3) : corners) {
          const point = rows[row]?.[column]
          if (point) {
            positions.push(...point)
            colors.push(...tone(row))
          }
        }
      }
    }
  }
  return { positions: new Float32Array(positions), colors: new Float32Array(colors) }
}
