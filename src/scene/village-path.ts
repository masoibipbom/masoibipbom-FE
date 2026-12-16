import { CatmullRomCurve3, Vector3 } from 'three'
import type { Prop } from './layout'

export type PathPoint = { readonly x: number; readonly z: number }

export type Road = readonly PathPoint[]

export type VillageRoads = {
  readonly trunk: Road
  readonly branches: readonly Road[]
  readonly gate: readonly Road[]
}

export type PathPose = PathPoint & { readonly heading: number }

type Polar = { readonly angle: number; readonly radius: number }

export const PATH_HALF_WIDTH = 0.62
export const LANE_OFFSET = 0.37
const STEP = 0.2
const DOORSTEP = 0.95
const TURNING_SPACE = 6
const JUNCTION_SPACE = 6
const ROUNDING_PASSES = 12
const GAP_RADII = [8.9, 6.3, 8.8, 6.25, 9, 6.35, 8.7] as const
const JUNCTION_SHARE = 0.6
const BRANCH_SWAY = 0.6
const SWAY_SHARE = 0.1
const TAIL: readonly Polar[] = [
  { angle: 0.12, radius: 7 },
  { angle: 0.42, radius: 9.2 },
  { angle: 0.2, radius: 11.4 },
]
const CAMERA_SIDE = Math.PI / 2
const TURN = Math.PI * 2

function angleOf(point: PathPoint): number {
  return (Math.atan2(point.z, point.x) - CAMERA_SIDE + TURN) % TURN
}

function polar({ angle, radius }: Polar): PathPoint {
  return {
    x: radius * Math.cos(angle + CAMERA_SIDE),
    z: radius * Math.sin(angle + CAMERA_SIDE),
  }
}

function blend(from: Polar, to: Polar, share: number): Polar {
  return {
    angle: from.angle + (to.angle - from.angle) * share,
    radius: from.radius + (to.radius - from.radius) * share,
  }
}

function evenly(points: Road, closed: boolean): Road {
  const curve = new CatmullRomCurve3(
    points.map(({ x, z }) => new Vector3(x, 0, z)),
    closed,
    'centripetal',
  )
  curve.arcLengthDivisions = Math.max(200, points.length * 8)
  const count = Math.max(2, Math.round(curve.getLength() / STEP))
  const spaced = curve.getSpacedPoints(count).map(({ x, z }) => ({ x, z }))
  return closed ? spaced.slice(0, count) : spaced
}

function rounded(points: Road, closed: boolean): Road {
  const count = points.length
  return points.map((point, index) => {
    if (!closed && (index === 0 || index === count - 1)) {
      return point
    }
    const before = points[(index + count - 1) % count] ?? point
    const after = points[(index + 1) % count] ?? point
    return {
      x: (before.x + point.x * 2 + after.x) / 4,
      z: (before.z + point.z * 2 + after.z) / 4,
    }
  })
}

function smooth(points: Road, closed: boolean): Road {
  let road = evenly(points, closed)
  for (let pass = 0; pass < ROUNDING_PASSES; pass += 1) {
    road = rounded(road, closed)
  }
  return evenly(road, closed)
}

function nearestIndex(road: Road, target: PathPoint): number {
  let best = 0
  let bestDistance = Infinity
  road.forEach((point, index) => {
    const distance = Math.hypot(point.x - target.x, point.z - target.z)
    if (distance < bestDistance) {
      best = index
      bestDistance = distance
    }
  })
  return best
}

export function villageRoads(
  props: readonly Prop[],
  gateRoads: readonly Road[] = [],
): VillageRoads {
  const doors = props
    .filter((prop) => prop.kind === 'house')
    .map((house) => ({ angle: angleOf(house), radius: Math.hypot(house.x, house.z) - DOORSTEP }))
    .sort((one, two) => one.angle - two.angle)
  const bends = doors.slice(1).map((door, index) => ({
    angle: (door.angle + (doors[index]?.angle ?? door.angle)) / 2,
    radius: GAP_RADII[index % GAP_RADII.length] ?? GAP_RADII[0],
  }))
  const first = doors[0]
  const last = doors[doors.length - 1]
  if (!first || !last || bends.length === 0) {
    return { trunk: [], branches: [], gate: [] }
  }
  const tail = TAIL.map(({ angle, radius }) => ({ angle: last.angle + angle, radius }))
  const trunk = smooth([first, ...bends, ...tail, last].map(polar), false)
  const branches = doors.slice(1, -1).flatMap((door, index) => {
    const before = bends[index]
    const after = bends[index + 1]
    if (!before || !after) {
      return []
    }
    const inner = before.radius < after.radius ? before : after
    const outer = inner === before ? after : before
    const junction = nearestIndex(trunk, polar(blend(outer, inner, JUNCTION_SHARE)))
    const start = trunk[junction]
    const towardInner =
      trunk[Math.max(0, Math.min(trunk.length - 1, junction + (inner === after ? 3 : -3)))]
    if (!start || !towardInner) {
      return []
    }
    const approach = { angle: door.angle, radius: door.radius - 0.9 }
    const middle = blend(
      { angle: angleOf(start), radius: Math.hypot(start.x, start.z) },
      approach,
      0.5,
    )
    const reach = Math.hypot(start.x, start.z)
    const swing = Math.min(BRANCH_SWAY, (door.radius - reach) * SWAY_SHARE)
    const sway = (index % 2 === 0 ? swing : -swing) / middle.radius
    const bend = { angle: middle.angle + sway, radius: middle.radius }
    return [smooth([towardInner, start, polar(bend), polar(approach), polar(door)], false)]
  })
  const gate = gateRoads.map((road, index) => {
    const [start, ...rest] = road
    const joined = start && index === 0 ? trunk[nearestIndex(trunk, start)] : start
    return smooth(joined ? [joined, ...rest] : road, false)
  })
  return { trunk, branches, gate }
}

function direction(points: Road, index: number, closed: boolean): PathPoint {
  const count = points.length
  const at = (position: number) =>
    points[closed ? (position + count) % count : Math.min(count - 1, Math.max(0, position))]
  const before = at(index - 1)
  const after = at(index + 1)
  if (!before || !after) {
    return { x: 0, z: 1 }
  }
  const x = after.x - before.x
  const z = after.z - before.z
  const length = Math.hypot(x, z) || 1
  return { x: x / length, z: z / length }
}

function beside(points: Road, index: number, closed: boolean, side: number): PathPoint {
  const point = points[index] ?? { x: 0, z: 0 }
  const forward = direction(points, index, closed)
  return { x: point.x - forward.z * side, z: point.z + forward.x * side }
}

function lane(points: Road): Road {
  return points.map((_, index) => beside(points, index, false, LANE_OFFSET))
}

function upTo(road: Road, limit: PathPoint): Road {
  return road.slice(0, nearestIndex(road, limit) + 1)
}

export function walkingRoute({ trunk, branches, gate }: VillageRoads, turnBack?: PathPoint): Road {
  const outward = [...trunk].reverse().slice(TURNING_SPACE, -TURNING_SPACE)
  const errands: Road[] = branches.map((branch) => branch.slice(JUNCTION_SPACE, -TURNING_SPACE))
  if (turnBack && gate.length > 0) {
    errands.push(upTo(evenly(thinned(gate.flat()), false), turnBack))
  }
  const stops = errands
    .map((branch) => ({
      branch,
      index: nearestIndex(outward, branch[0] ?? { x: 0, z: 0 }),
    }))
    .sort((one, two) => one.index - two.index)
  const route: PathPoint[] = []
  let from = 0
  for (const { branch, index } of stops) {
    route.push(...lane(outward.slice(from, index + 1)))
    route.push(...lane(branch), ...lane([...branch].reverse()))
    from = index
  }
  route.push(...lane(outward.slice(from)), ...lane([...outward].reverse()))
  return smooth(thinned(route), true)
}

function thinned(points: Road): Road {
  const kept: PathPoint[] = []
  for (const point of points) {
    const last = kept[kept.length - 1]
    if (!last || Math.hypot(point.x - last.x, point.z - last.z) > STEP * 0.5) {
      kept.push(point)
    }
  }
  return kept
}

export function routePose(route: Road, share: number): PathPose {
  const count = route.length
  const position = (((share % 1) + 1) % 1) * count
  const index = Math.floor(position) % count
  const from = route[index]
  const to = route[(index + 1) % count]
  if (!from || !to) {
    return { x: 0, z: 0, heading: 0 }
  }
  const t = position - Math.floor(position)
  const here = direction(route, index, true)
  const ahead = direction(route, (index + 1) % count, true)
  return {
    x: from.x + (to.x - from.x) * t,
    z: from.z + (to.z - from.z) * t,
    heading: Math.atan2(here.x + (ahead.x - here.x) * t, here.z + (ahead.z - here.z) * t),
  }
}

export function allRoads({ trunk, branches, gate }: VillageRoads): readonly Road[] {
  return [trunk, ...branches, ...gate]
}

export function distanceToRoads(roads: VillageRoads, x: number, z: number): number {
  return Math.min(
    ...allRoads(roads).flatMap((road) => road.map((point) => Math.hypot(point.x - x, point.z - z))),
  )
}

export function nearRoads(roads: VillageRoads, x: number, z: number, margin: number): boolean {
  return distanceToRoads(roads, x, z) < PATH_HALF_WIDTH + margin
}

export type RoadRibbon = {
  readonly positions: number[]
  readonly stoneUv: number[]
  readonly edgeUv: number[]
  readonly index: number[]
}

export function roadRibbon(roads: readonly Road[], tile: number): RoadRibbon {
  const ribbon: RoadRibbon = { positions: [], stoneUv: [], edgeUv: [], index: [] }
  const across = (PATH_HALF_WIDTH * 2) / tile
  for (const road of roads) {
    const start = ribbon.positions.length / 3
    road.forEach((_, row) => {
      const left = beside(road, row, false, -PATH_HALF_WIDTH)
      const right = beside(road, row, false, PATH_HALF_WIDTH)
      const along = (row * STEP) / tile
      ribbon.positions.push(left.x, 0, left.z, right.x, 0, right.z)
      ribbon.stoneUv.push(0, along, across, along)
      ribbon.edgeUv.push(0, along, 1, along)
      if (row + 1 < road.length) {
        const corner = start + row * 2
        ribbon.index.push(corner, corner + 1, corner + 2, corner + 1, corner + 3, corner + 2)
      }
    })
  }
  return ribbon
}
