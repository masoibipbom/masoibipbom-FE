import { seededRandom } from './layout'
import type { PaletteKey } from './palette'
import { type PathPose, type Road, routePose } from './village-path'

export type Activity = 'walk' | 'look'

export type Wanderer = {
  readonly start: number
  readonly seed: number
  readonly cloth: readonly [PaletteKey, PaletteKey, number]
}

export type WandererPose = PathPose & { readonly activity: Activity }

export const WALK_SPEED = 0.7
export const WALK_SECS = 15
export const REST_SECS = 8
const CYCLE_SECS = WALK_SECS + REST_SECS
const ROUTE_STEP = 0.2
const LOOK_AROUND = 0.75
const STEP_ASIDE = 0.35
const STEP_SHARE = 0.09

const CLOTHS: readonly Wanderer['cloth'][] = [
  ['wood', 'stone', 0.3],
  ['stone', 'mist', 0.25],
  ['wood', 'stone-dark', 0.3],
  ['stone', 'stone-dark', 0.2],
  ['wood', 'mist', 0.25],
  ['stone', 'wood', 0.5],
]

export const WANDERERS: readonly Wanderer[] = CLOTHS.map((cloth, index) => ({
  start: index / CLOTHS.length,
  seed: 4100 + index * 1000,
  cloth,
}))

type Stride = { readonly walkedSecs: number; readonly activity: Activity; readonly rested: number }

function stride(wanderer: Wanderer, elapsedSecs: number): Stride {
  const time = elapsedSecs + wanderer.start * CYCLE_SECS
  const cycle = Math.floor(time / CYCLE_SECS)
  const within = time - cycle * CYCLE_SECS
  const random = seededRandom(wanderer.seed + cycle)
  const restAt = WALK_SECS * (0.15 + random() * 0.7)
  const before = (cycle - wanderer.start) * WALK_SECS
  if (within < restAt) {
    return { walkedSecs: before + within, activity: 'walk', rested: 0 }
  }
  if (within < restAt + REST_SECS) {
    return {
      walkedSecs: before + restAt,
      activity: 'look',
      rested: (within - restAt) / REST_SECS,
    }
  }
  return { walkedSecs: before + within - REST_SECS, activity: 'walk', rested: 0 }
}

export function wandererPose(route: Road, wanderer: Wanderer, elapsedSecs: number): WandererPose {
  const { walkedSecs, activity, rested } = stride(wanderer, elapsedSecs)
  const lap = route.length * ROUTE_STEP
  const pose = routePose(route, wanderer.start + (walkedSecs * WALK_SPEED) / lap)
  const glance = Math.sin(rested * Math.PI * 2) * Math.sin(rested * Math.PI) * LOOK_AROUND
  const aside = STEP_ASIDE * Math.min(1, rested / STEP_SHARE, (1 - rested) / STEP_SHARE)
  const shift = activity === 'walk' ? 0 : aside
  return {
    x: pose.x - Math.cos(pose.heading) * shift,
    z: pose.z + Math.sin(pose.heading) * shift,
    heading: pose.heading + glance,
    activity,
  }
}
