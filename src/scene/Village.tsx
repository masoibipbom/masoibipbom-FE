import { Clone, useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import { type ForestProp, forestProps, nearRiver } from './forest-layout'
import { type Prop, villageExtras, villageProps } from './layout'
import { Mountains } from './Mountains'
import type { Palette } from './palette'
import { River } from './River'
import {
  forestModelUrl,
  ROCK_MODELS,
  ROOF_MODELS,
  SIDE_WALL_MODELS,
  TREE_MODELS,
  type VillageModel,
  villageModelUrl,
} from './village-models'

const VILLAGE_SEED = 20261214
const VILLAGE_COUNTS = { houses: 8, trees: 22, rocks: 2, lanterns: 4 }
const FOREST_SEED = 20261215
const RIVER_TREE_MARGIN = 1.2

function pick<T>(items: readonly [T, ...T[]], variant: number): T {
  return items[variant % items.length] ?? items[0]
}

type ModelProps = {
  readonly name: VillageModel
  readonly position?: [number, number, number]
  readonly rotation?: number
  readonly scale?: number
}

function Model({ name, position = [0, 0, 0], rotation = 0, scale = 1 }: ModelProps) {
  const gltf = useGLTF(villageModelUrl(name), false, false)
  return (
    <Clone
      object={gltf.scene}
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
      castShadow
      receiveShadow
    />
  )
}

function House({ prop }: { prop: Prop }) {
  const sideWall = pick(SIDE_WALL_MODELS, prop.variant)
  return (
    <group position={[prop.x, 0, prop.z]} rotation={[0, prop.rotation, 0]} scale={prop.scale}>
      <Model name="wall-wood-door" rotation={-Math.PI / 2} />
      <Model name={sideWall} rotation={0} />
      <Model name={sideWall} rotation={Math.PI} />
      <Model name="wall-wood" rotation={Math.PI / 2} />
      <Model name={pick(ROOF_MODELS, prop.variant)} position={[0, 1, 0]} />
    </group>
  )
}

function VillageProp({ prop }: { prop: Prop }) {
  const position: [number, number, number] = [prop.x, 0, prop.z]
  switch (prop.kind) {
    case 'house':
      return <House prop={prop} />
    case 'tree':
      return (
        <Model
          name={pick(TREE_MODELS, prop.variant)}
          position={position}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      )
    case 'rock':
      return (
        <Model
          name={pick(ROCK_MODELS, prop.variant)}
          position={position}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      )
    case 'lantern':
      return <Model name="lantern" position={position} scale={prop.scale} />
    case 'fence':
      return <Model name="fence" position={position} rotation={prop.rotation} scale={prop.scale} />
    case 'cart':
      return <Model name="cart" position={position} rotation={prop.rotation} scale={prop.scale} />
    case 'bench':
      return (
        <Model name="stall-bench" position={position} rotation={prop.rotation} scale={prop.scale} />
      )
  }
}

function ForestPiece({ prop }: { prop: ForestProp }) {
  const gltf = useGLTF(forestModelUrl(prop.model), false, false)
  return (
    <Clone
      object={gltf.scene}
      position={[prop.x, prop.y, prop.z]}
      rotation={[0, prop.rotation, 0]}
      scale={prop.scale}
      castShadow={prop.castShadow}
      receiveShadow
    />
  )
}

function keepClearOfRiver(prop: Prop): boolean {
  return prop.kind !== 'tree' || !nearRiver(prop.x, prop.z, RIVER_TREE_MARGIN)
}

export function Village({ palette }: { palette: Palette }) {
  const { props, forest } = useMemo(() => {
    const village = [
      ...villageProps(VILLAGE_SEED, VILLAGE_COUNTS),
      ...villageExtras(VILLAGE_COUNTS.houses),
    ].filter(keepClearOfRiver)
    return { props: village, forest: forestProps(FOREST_SEED, village) }
  }, [])
  return (
    <group>
      {props.map((prop, index) => (
        <VillageProp key={index} prop={prop} />
      ))}
      {forest.map((prop, index) => (
        <ForestPiece key={index} prop={prop} />
      ))}
      <River palette={palette} />
      <Mountains />
    </group>
  )
}
