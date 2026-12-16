import { arcAngle, type Placement, seededRandom } from './layout'
import type { ForestModel } from './village-models'

export const RIVER_Z = -15.5
export const RIVER_HALF_WIDTH = 1.3
export const RIVER_BANK = 0.6
export const RIVER_HALF_LENGTH = 50
const RIVER_MEANDER = 1.1
const RIVER_WAVE = 0.14

const BRIDGE_X = 4.6
export const BRIDGE_LENGTH = 4.6
export const BRIDGE_HALF_WIDTH = 0.85
const BRIDGE_FOOT = 0.05
const BRIDGE_RISE = 0.5
const BRIDGE_PLANK = 0.035
const BRIDGE_RAMP = 0.3
const HUT_FRACTION = 0.08
const HUT_RADIUS = 12
const HUT_SCALE = 2.2
const TENT_FRACTIONS = [0.375, 0.625] as const
const TENT_RADIUS = 12.6
const PINE_COUNT = 14
const PINE_CLEARANCE = 2.2
const PATCH_COUNT = 9
const PLANT_COUNT = 10
export const LOW_PROP_MIN_RADIUS = 5

export type Point = { readonly x: number; readonly z: number }

export type ForestProp = {
  readonly model: ForestModel
  readonly x: number
  readonly y: number
  readonly z: number
  readonly rotation: number
  readonly scale: number
  readonly castShadow: boolean
}

export function riverCenterZ(x: number): number {
  return RIVER_Z + RIVER_MEANDER * Math.sin(x * RIVER_WAVE)
}

function riverSlope(x: number): number {
  return RIVER_MEANDER * RIVER_WAVE * Math.cos(x * RIVER_WAVE)
}

export const BRIDGE: Placement = {
  x: BRIDGE_X,
  z: riverCenterZ(BRIDGE_X),
  facing: Math.atan2(-riverSlope(BRIDGE_X), 1),
}

export function alongBridge(distance: number): Point {
  return {
    x: BRIDGE.x + Math.sin(BRIDGE.facing) * distance,
    z: BRIDGE.z + Math.cos(BRIDGE.facing) * distance,
  }
}

export function bridgeHeight(across: number): number {
  const reach = (2 * across) / BRIDGE_LENGTH
  return BRIDGE_FOOT + BRIDGE_RISE * Math.max(0, 1 - reach * reach)
}

export function walkHeight(x: number, z: number): number {
  const sin = Math.sin(BRIDGE.facing)
  const cos = Math.cos(BRIDGE.facing)
  const across = (x - BRIDGE.x) * sin + (z - BRIDGE.z) * cos
  const aside = (x - BRIDGE.x) * cos - (z - BRIDGE.z) * sin
  const ramp = Math.min(
    1,
    Math.max(0, (BRIDGE_LENGTH / 2 + BRIDGE_RAMP - Math.abs(across)) / BRIDGE_RAMP),
  )
  return Math.abs(aside) < BRIDGE_HALF_WIDTH ? (bridgeHeight(across) + BRIDGE_PLANK) * ramp : 0
}

export function nearRiver(x: number, z: number, margin: number): boolean {
  return Math.abs(z - riverCenterZ(x)) < RIVER_HALF_WIDTH + RIVER_BANK + margin
}

function clearOf(points: readonly Point[], x: number, z: number, distance: number): boolean {
  return points.every((point) => Math.hypot(point.x - x, point.z - z) >= distance)
}

function prop(
  model: ForestModel,
  x: number,
  z: number,
  rotation: number,
  scale: number,
  castShadow = true,
  y = 0,
): ForestProp {
  return { model, x, y, z, rotation, scale, castShadow }
}

function onBank(x: number, side: 1 | -1, offset: number): Point {
  return { x, z: riverCenterZ(x) + side * (RIVER_HALF_WIDTH + offset) }
}

function riverside(): ForestProp[] {
  const fenceLeft = onBank(BRIDGE_X - 2.6, 1, 0.9)
  const fenceRight = onBank(BRIDGE_X + 2.6, 1, 0.9)
  const rocksLow = onBank(-6.5, 1, 0.5)
  const rocksFar = onBank(10, -1, 0.6)
  const stonesNear = onBank(-1.8, 1, 0.4)
  const stonesFar = onBank(13, 1, 0.4)
  const rocksHigh = onBank(-12, -1, 1.2)
  return [
    prop('fence', fenceLeft.x, fenceLeft.z, 0, 2),
    prop('fence', fenceRight.x, fenceRight.z, 0, 2),
    prop('rocks-low', rocksLow.x, rocksLow.z, 0.6, 1.6),
    prop('rocks-low', rocksFar.x, rocksFar.z, 2.1, 1.4),
    prop('stones', stonesNear.x, stonesNear.z, 1.2, 1.5),
    prop('stones', stonesFar.x, stonesFar.z, 4, 1.3),
    prop('rocks-high', rocksHigh.x, rocksHigh.z, 0.4, 2, true, 1),
  ]
}

function camp(): ForestProp[] {
  const hutAngle = arcAngle(HUT_FRACTION)
  const hutX = HUT_RADIUS * Math.cos(hutAngle)
  const hutZ = HUT_RADIUS * Math.sin(hutAngle)
  const facing = Math.atan2(-hutX, -hutZ)
  const props = [
    prop('building-structure', hutX, hutZ, facing, HUT_SCALE),
    prop('building-roof', hutX, hutZ, facing, HUT_SCALE, true, HUT_SCALE),
    prop('flag', hutX + 1.9 * Math.cos(facing), hutZ - 1.9 * Math.sin(facing), facing, 2.5),
  ]
  for (const fraction of TENT_FRACTIONS) {
    const angle = arcAngle(fraction)
    const x = TENT_RADIUS * Math.cos(angle)
    const z = TENT_RADIUS * Math.sin(angle)
    props.push(prop('tent', x, z, Math.atan2(-x, -z), 2.2))
  }
  return props
}

export function forestProps(seed: number, occupied: readonly Point[]): ForestProp[] {
  const random = seededRandom(seed)
  const fixed = [...riverside(), ...camp()]
  const taken: Point[] = [...occupied, ...fixed, BRIDGE]
  const pines: ForestProp[] = []
  for (let index = 0; index < PINE_COUNT; index += 1) {
    const angle = arcAngle(random())
    const radius = 13 + random() * 9
    const x = radius * Math.cos(angle)
    const z = radius * Math.sin(angle)
    const model = random() < 0.5 ? 'tree' : 'tree-high'
    const scale = 2.4 + random() * 0.8
    const rotation = random() * Math.PI * 2
    if (!nearRiver(x, z, 1) && clearOf(taken, x, z, PINE_CLEARANCE)) {
      pines.push(prop(model, x, z, rotation, scale))
      taken.push({ x, z })
    }
  }
  const low: ForestProp[] = []
  const lowCount = PATCH_COUNT + PLANT_COUNT
  for (let index = 0; index < lowCount; index += 1) {
    const angle = random() * Math.PI * 2
    const radius = LOW_PROP_MIN_RADIUS + Math.sqrt(random()) * 9
    const x = radius * Math.cos(angle)
    const z = radius * Math.sin(angle)
    const rotation = random() * Math.PI * 2
    const size = random()
    if (nearRiver(x, z, 0.3)) {
      continue
    }
    if (index < PATCH_COUNT) {
      low.push(prop('patch-grass', x, z, rotation, 1.4 + size * 0.8, false))
    } else {
      low.push(prop('plant', x, z, rotation, 2 + size, false))
    }
  }
  return [...fixed, ...pines, ...low]
}
