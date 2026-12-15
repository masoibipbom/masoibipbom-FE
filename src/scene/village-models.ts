import { useGLTF } from '@react-three/drei'

export const TREE_MODELS = ['tree', 'tree-high', 'tree-crooked', 'tree-high-round'] as const
export const ROCK_MODELS = ['rock-large', 'rock-small'] as const
export const ROOF_MODELS = ['roof-point', 'roof-high-point'] as const
export const SIDE_WALL_MODELS = ['wall-wood-window-shutters', 'wall-wood'] as const

export const VILLAGE_MODELS = [
  ...TREE_MODELS,
  ...ROCK_MODELS,
  ...ROOF_MODELS,
  ...SIDE_WALL_MODELS,
  'wall-wood-door',
  'lantern',
  'fence',
  'cart',
  'stall-bench',
] as const

export type VillageModel = (typeof VILLAGE_MODELS)[number]

export function villageModelUrl(name: VillageModel): string {
  return `/models/town/${name}.glb`
}

export const FOREST_MODELS = [
  'tree',
  'tree-high',
  'patch-grass',
  'plant',
  'tent',
  'fence',
  'rocks-high',
  'rocks-low',
  'stones',
  'bridge',
  'flag',
  'building-structure',
  'building-roof',
] as const

export type ForestModel = (typeof FOREST_MODELS)[number]

export function forestModelUrl(name: ForestModel): string {
  return `/models/forest/${name}.glb`
}

export const MOUNTAIN_MODELS = ['block-grass-large-tall', 'block-grass-large-slope-steep'] as const

export type MountainModel = (typeof MOUNTAIN_MODELS)[number]

export function mountainModelUrl(name: MountainModel): string {
  return `/models/platformer/${name}.glb`
}

export function preloadVillageModels(): void {
  for (const name of MOUNTAIN_MODELS) {
    useGLTF.preload(mountainModelUrl(name), false, false)
  }
  for (const name of VILLAGE_MODELS) {
    useGLTF.preload(villageModelUrl(name), false, false)
  }
  for (const name of FOREST_MODELS) {
    useGLTF.preload(forestModelUrl(name), false, false)
  }
}
