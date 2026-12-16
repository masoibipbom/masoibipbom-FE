import type { PaletteKey } from './palette'
import { type PathPose, pathPose, type VillagePath } from './village-path'

export type Wanderer = {
  readonly start: number
  readonly direction: 1 | -1
  readonly cloth: readonly [PaletteKey, PaletteKey, number]
}

export const WALK_SPEED = 0.7
const KEEP_RIGHT = 0.36

export const WANDERERS: readonly Wanderer[] = [
  { start: 0.02, direction: 1, cloth: ['wood', 'stone', 0.3] },
  { start: 0.36, direction: 1, cloth: ['stone', 'stone-dark', 0.2] },
  { start: 0.69, direction: 1, cloth: ['wood', 'stone-dark', 0.3] },
  { start: 0.14, direction: -1, cloth: ['stone', 'mist', 0.25] },
  { start: 0.47, direction: -1, cloth: ['wood', 'mist', 0.25] },
  { start: 0.81, direction: -1, cloth: ['stone', 'wood', 0.5] },
]

export function wandererPose(path: VillagePath, wanderer: Wanderer, elapsedSecs: number): PathPose {
  const distance = wanderer.start * path.length + elapsedSecs * WALK_SPEED
  return pathPose(path, distance, wanderer.direction, KEEP_RIGHT)
}
