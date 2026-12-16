import { CatmullRomCurve3, Vector3 } from 'three'
import type { Prop } from './layout'

export type PathPoint = { readonly x: number; readonly z: number }

export type VillagePath = {
  readonly points: readonly PathPoint[]
  readonly length: number
}

export type PathPose = PathPoint & { readonly heading: number }

export const PATH_HALF_WIDTH = 0.75
const DOOR_DISTANCE = 1.75
const OUTWARD_SWING = 1.5
const INWARD_RADIUS = 6.5
const FRONT_RADII = [6.9, 10.6, 7.2, 10.3, 6.8]
const SAMPLES = 280
const ROUNDING_PASSES = 14
const ROUNDING_REACH = 2
const CAMERA_SIDE = Math.PI / 2
const TURN = Math.PI * 2

function angleOf(point: PathPoint): number {
  return (Math.atan2(point.z, point.x) - CAMERA_SIDE + TURN) % TURN
}

function polar(angle: number, radius: number): Vector3 {
  return new Vector3(
    radius * Math.cos(angle + CAMERA_SIDE),
    0,
    radius * Math.sin(angle + CAMERA_SIDE),
  )
}

function evenPoints(curve: CatmullRomCurve3): Vector3[] {
  curve.arcLengthDivisions = SAMPLES * 4
  return curve.getSpacedPoints(SAMPLES).slice(0, SAMPLES)
}

function rounded(points: readonly Vector3[]): Vector3[] {
  const count = points.length
  return points.map((point, index) => {
    const before = points[(index + count - ROUNDING_REACH) % count] ?? point
    const after = points[(index + ROUNDING_REACH) % count] ?? point
    return before.clone().add(after).add(point).divideScalar(3)
  })
}

export function villagePath(props: readonly Prop[]): VillagePath {
  const doors = props
    .filter((prop) => prop.kind === 'house')
    .map((house) => ({
      angle: angleOf(house),
      radius: Math.hypot(house.x, house.z) - DOOR_DISTANCE,
    }))
    .sort((one, two) => one.angle - two.angle)
  const first = doors[0]
  const last = doors[doors.length - 1]
  if (!first || !last) {
    return { points: [], length: 0 }
  }
  const stops = doors.flatMap((door, index) => {
    const next = doors[index + 1]
    const stop = polar(door.angle, door.radius)
    if (!next) {
      return [stop]
    }
    const bend = index % 2 === 0 ? (door.radius + next.radius) / 2 + OUTWARD_SWING : INWARD_RADIUS
    return [stop, polar((door.angle + next.angle) / 2, bend)]
  })
  const span = first.angle + TURN - last.angle
  const front = FRONT_RADII.map((radius, index) =>
    polar(last.angle + (span * (index + 1)) / (FRONT_RADII.length + 1), radius),
  )
  let curve = new CatmullRomCurve3([...stops, ...front], true, 'centripetal')
  for (let pass = 0; pass < ROUNDING_PASSES; pass += 1) {
    curve = new CatmullRomCurve3(rounded(evenPoints(curve)), true, 'centripetal')
  }
  const points = evenPoints(curve).map(({ x, z }) => ({ x, z }))
  return { points, length: curve.getLength() }
}

export function pathPose(
  path: VillagePath,
  distance: number,
  direction: 1 | -1,
  side: number,
): PathPose {
  const count = path.points.length
  const along = (((direction * distance) / path.length) % 1) + 1
  const position = (along % 1) * count
  const index = Math.floor(position) % count
  const from = path.points[index]
  const to = path.points[(index + 1) % count]
  const after = path.points[(index + 2) % count]
  if (!from || !to || !after) {
    return { x: 0, z: 0, heading: 0 }
  }
  const t = position - Math.floor(position)
  const stepX = (to.x - from.x) * (1 - t) + (after.x - to.x) * t
  const stepZ = (to.z - from.z) * (1 - t) + (after.z - to.z) * t
  const length = Math.hypot(stepX, stepZ)
  const forwardX = (direction * stepX) / length
  const forwardZ = (direction * stepZ) / length
  return {
    x: from.x + (to.x - from.x) * t - forwardZ * side,
    z: from.z + (to.z - from.z) * t + forwardX * side,
    heading: Math.atan2(forwardX, forwardZ),
  }
}

export function nearPath(path: VillagePath, x: number, z: number, margin: number): boolean {
  return path.points.some(
    (point) => Math.hypot(point.x - x, point.z - z) < PATH_HALF_WIDTH + margin,
  )
}

export type PathRibbon = {
  readonly positions: Float32Array
  readonly stoneUv: Float32Array
  readonly edgeUv: Float32Array
  readonly index: number[]
}

export function pathRibbon(path: VillagePath, tile: number): PathRibbon {
  const count = path.points.length
  const rows = count + 1
  const positions = new Float32Array(rows * 6)
  const stoneUv = new Float32Array(rows * 4)
  const edgeUv = new Float32Array(rows * 4)
  const index: number[] = []
  const repeats = Math.round(path.length / tile)
  const across = (PATH_HALF_WIDTH * 2) / tile
  for (let row = 0; row < rows; row += 1) {
    const distance = (row / count) * path.length
    const left = pathPose(path, distance, 1, -PATH_HALF_WIDTH)
    const right = pathPose(path, distance, 1, PATH_HALF_WIDTH)
    const along = (row / count) * repeats
    positions.set([left.x, 0, left.z, right.x, 0, right.z], row * 6)
    stoneUv.set([0, along, across, along], row * 4)
    edgeUv.set([0, along, 1, along], row * 4)
    if (row < count) {
      const start = row * 2
      index.push(start, start + 1, start + 2, start + 1, start + 3, start + 2)
    }
  }
  return { positions, stoneUv, edgeUv, index }
}
