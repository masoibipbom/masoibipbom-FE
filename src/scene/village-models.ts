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

export function preloadVillageModels(): void {
  for (const name of VILLAGE_MODELS) {
    useGLTF.preload(villageModelUrl(name), false, false)
  }
}
