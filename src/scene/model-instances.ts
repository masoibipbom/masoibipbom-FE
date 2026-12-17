import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import type { ForestProp } from './forest-layout'
import type { ModelPack } from './gothic-material'
import type { Prop } from './layout'
import {
  type ForestModel,
  forestModelUrl,
  ROCK_MODELS,
  ROOF_MODELS,
  SIDE_WALL_MODELS,
  TREE_MODELS,
  type VillageModel,
  villageModelUrl,
} from './village-models'

export type Placement = {
  readonly url: string
  readonly pack: ModelPack
  readonly castShadow: boolean
  readonly matrix: Matrix4
}

export type InstanceBatch = {
  readonly key: string
  readonly url: string
  readonly pack: ModelPack
  readonly castShadow: boolean
  readonly matrices: readonly Matrix4[]
}

const SHELTERS: ReadonlySet<ForestModel> = new Set<ForestModel>(['tent', 'building-roof'])

function pick<T>(items: readonly [T, ...T[]], variant: number): T {
  return items[variant % items.length] ?? items[0]
}

export function placeMatrix(
  position: readonly [number, number, number],
  rotationY: number,
  scale: number,
): Matrix4 {
  return new Matrix4().compose(
    new Vector3(...position),
    new Quaternion().setFromEuler(new Euler(0, rotationY, 0)),
    new Vector3(scale, scale, scale),
  )
}

function villagePiece(name: VillageModel, matrix: Matrix4): Placement {
  return {
    url: villageModelUrl(name),
    pack: name.startsWith('wall-') ? 'town-wall' : 'town',
    castShadow: true,
    matrix,
  }
}

function housePieces(prop: Prop): Placement[] {
  const house = placeMatrix([prop.x, 0, prop.z], prop.rotation, prop.scale)
  const sideWall = pick(SIDE_WALL_MODELS, prop.variant)
  const parts: readonly [VillageModel, number, number][] = [
    ['wall-wood-door', -Math.PI / 2, 0],
    [sideWall, 0, 0],
    [sideWall, Math.PI, 0],
    ['wall-wood', Math.PI / 2, 0],
    [pick(ROOF_MODELS, prop.variant), 0, 1],
  ]
  return parts.map(([name, rotation, lift]) =>
    villagePiece(name, house.clone().multiply(placeMatrix([0, lift, 0], rotation, 1))),
  )
}

function propModel(prop: Prop): VillageModel | null {
  switch (prop.kind) {
    case 'tree':
      return pick(TREE_MODELS, prop.variant)
    case 'rock':
      return pick(ROCK_MODELS, prop.variant)
    case 'lantern':
      return 'lantern'
    case 'fence':
      return 'fence'
    case 'cart':
      return 'cart'
    case 'bench':
      return 'stall-bench'
    case 'house':
    case 'well':
      return null
  }
}

export function villagePlacements(props: readonly Prop[]): Placement[] {
  return props.flatMap((prop) => {
    if (prop.kind === 'house') {
      return housePieces(prop)
    }
    const name = propModel(prop)
    if (name === null) {
      return []
    }
    const rotation = prop.kind === 'lantern' ? 0 : prop.rotation
    return [villagePiece(name, placeMatrix([prop.x, 0, prop.z], rotation, prop.scale))]
  })
}

export function forestPlacements(props: readonly ForestProp[]): Placement[] {
  return props.map((prop) => ({
    url: forestModelUrl(prop.model),
    pack: SHELTERS.has(prop.model) ? 'forest-shelter' : 'forest',
    castShadow: prop.castShadow,
    matrix: placeMatrix([prop.x, prop.y, prop.z], prop.rotation, prop.scale),
  }))
}

export function batchPlacements(placements: readonly Placement[]): InstanceBatch[] {
  const batches = new Map<string, InstanceBatch & { matrices: Matrix4[] }>()
  for (const placement of placements) {
    const key = `${placement.url}|${placement.pack}|${placement.castShadow ? 'cast' : 'flat'}`
    const known = batches.get(key)
    if (known) {
      known.matrices.push(placement.matrix)
    } else {
      batches.set(key, {
        key,
        url: placement.url,
        pack: placement.pack,
        castShadow: placement.castShadow,
        matrices: [placement.matrix],
      })
    }
  }
  return [...batches.values()]
}
