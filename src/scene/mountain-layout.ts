import { seededRandom } from './layout'
import type { MountainModel } from './village-models'

export const MOUNTAIN_COUNT = 9
export const MOUNTAIN_MIN_RADIUS = 48
export const MOUNTAIN_MAX_RADIUS = 54
export const GROUND_RADIUS = 60
export const TIERS = [1, 0.62, 0.36] as const
const MIN_SCALE = 3.2
const MAX_SCALE = 4.6
const TALL_HALF_WIDTH = 1.04
const TALL_HEIGHT = 2
const SLOPE_HALF_DEPTH = 0.93
const SLOPE_SHARE = 0.6
const TIER_DRIFT = 0.25

export type MountainPiece = {
  readonly model: MountainModel
  readonly x: number
  readonly y: number
  readonly z: number
  readonly rotation: number
  readonly scale: number
}

function peak(
  cx: number,
  cz: number,
  scale: number,
  turn: number,
  random: () => number,
): MountainPiece[] {
  const pieces: MountainPiece[] = []
  let y = 0
  for (const share of TIERS) {
    const size = scale * share
    const drift = y === 0 ? 0 : (random() - 0.5) * TIER_DRIFT * scale
    pieces.push({
      model: 'block-grass-large-tall',
      x: cx + Math.cos(turn) * drift,
      y,
      z: cz - Math.sin(turn) * drift,
      rotation: turn,
      scale: size,
    })
    y += TALL_HEIGHT * size
  }
  const inward = Math.atan2(-cx, -cz)
  const slope = scale * SLOPE_SHARE
  const reach = TALL_HALF_WIDTH * scale + SLOPE_HALF_DEPTH * slope
  for (const side of [inward, inward + Math.PI / 2, inward - Math.PI / 2]) {
    const dx = Math.sin(side)
    const dz = Math.cos(side)
    pieces.push({
      model: 'block-grass-large-slope-steep',
      x: cx + dx * reach,
      y: 0,
      z: cz + dz * reach,
      rotation: Math.atan2(dx, dz),
      scale: slope,
    })
  }
  return pieces
}

export function mountainRange(seed: number): MountainPiece[] {
  const random = seededRandom(seed)
  const pieces: MountainPiece[] = []
  for (let index = 0; index < MOUNTAIN_COUNT; index += 1) {
    const angle = ((index + 0.5 + (random() - 0.5) * 0.4) / MOUNTAIN_COUNT) * Math.PI * 2
    const radius = MOUNTAIN_MIN_RADIUS + random() * (MOUNTAIN_MAX_RADIUS - MOUNTAIN_MIN_RADIUS)
    const scale = MIN_SCALE + random() * (MAX_SCALE - MIN_SCALE)
    const turn = random() * Math.PI * 2
    pieces.push(...peak(radius * Math.cos(angle), radius * Math.sin(angle), scale, turn, random))
  }
  return pieces
}
