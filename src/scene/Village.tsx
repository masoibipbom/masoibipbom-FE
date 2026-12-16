import { Clone, useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import type { ForestProp } from './forest-layout'
import { Bridge } from './Bridge'
import { HouseIvy } from './HouseIvy'
import { paintGothic } from './gothic-material'
import type { Prop } from './layout'
import type { Palette } from './palette'
import { River } from './River'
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
import { FOREST_LAYOUT, VILLAGE_LAYOUT } from './village-plan'
import { VillageLights } from './VillageLights'
import { Well } from './Well'

function pick<T>(items: readonly [T, ...T[]], variant: number): T {
  return items[variant % items.length] ?? items[0]
}

type ModelProps = {
  readonly name: VillageModel
  readonly position?: [number, number, number]
  readonly rotation?: number
  readonly scale?: number
  readonly palette: Palette
}

function Model({ name, position = [0, 0, 0], rotation = 0, scale = 1, palette }: ModelProps) {
  const gltf = useGLTF(villageModelUrl(name), false, false)
  const pack = name.startsWith('wall-') ? 'town-wall' : 'town'
  const scene = useMemo(() => paintGothic(gltf.scene, pack, palette), [gltf.scene, pack, palette])
  return (
    <Clone
      object={scene}
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
      castShadow
      receiveShadow
    />
  )
}

type PropProps = { readonly prop: Prop; readonly palette: Palette }

function House({ prop, palette }: PropProps) {
  const sideWall = pick(SIDE_WALL_MODELS, prop.variant)
  return (
    <group position={[prop.x, 0, prop.z]} rotation={[0, prop.rotation, 0]} scale={prop.scale}>
      <Model palette={palette} name="wall-wood-door" rotation={-Math.PI / 2} />
      <Model palette={palette} name={sideWall} rotation={0} />
      <Model palette={palette} name={sideWall} rotation={Math.PI} />
      <Model palette={palette} name="wall-wood" rotation={Math.PI / 2} />
      <Model palette={palette} name={pick(ROOF_MODELS, prop.variant)} position={[0, 1, 0]} />
    </group>
  )
}

function VillageProp({ prop, palette }: PropProps) {
  const position: [number, number, number] = [prop.x, 0, prop.z]
  switch (prop.kind) {
    case 'house':
      return <House prop={prop} palette={palette} />
    case 'tree':
      return (
        <Model
          palette={palette}
          name={pick(TREE_MODELS, prop.variant)}
          position={position}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      )
    case 'rock':
      return (
        <Model
          palette={palette}
          name={pick(ROCK_MODELS, prop.variant)}
          position={position}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      )
    case 'lantern':
      return <Model palette={palette} name="lantern" position={position} scale={prop.scale} />
    case 'fence':
      return (
        <Model
          palette={palette}
          name="fence"
          position={position}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      )
    case 'cart':
      return (
        <Model
          palette={palette}
          name="cart"
          position={position}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      )
    case 'bench':
      return (
        <Model
          palette={palette}
          name="stall-bench"
          position={position}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      )
    case 'well':
      return (
        <Well palette={palette} position={position} rotation={prop.rotation} scale={prop.scale} />
      )
  }
}

const SHELTERS: ReadonlySet<ForestModel> = new Set<ForestModel>(['tent', 'building-roof'])

function ForestPiece({ prop, palette }: { prop: ForestProp; palette: Palette }) {
  const gltf = useGLTF(forestModelUrl(prop.model), false, false)
  const pack = SHELTERS.has(prop.model) ? 'forest-shelter' : 'forest'
  const scene = useMemo(() => paintGothic(gltf.scene, pack, palette), [gltf.scene, pack, palette])
  return (
    <Clone
      object={scene}
      position={[prop.x, prop.y, prop.z]}
      rotation={[0, prop.rotation, 0]}
      scale={prop.scale}
      castShadow={prop.castShadow}
      receiveShadow
    />
  )
}

export function Village({ palette }: { palette: Palette }) {
  return (
    <group>
      {VILLAGE_LAYOUT.map((prop, index) => (
        <VillageProp key={index} prop={prop} palette={palette} />
      ))}
      {FOREST_LAYOUT.map((prop, index) => (
        <ForestPiece key={index} prop={prop} palette={palette} />
      ))}
      <VillageLights props={VILLAGE_LAYOUT} palette={palette} />
      <HouseIvy props={VILLAGE_LAYOUT} palette={palette} />
      <River palette={palette} />
      <Bridge palette={palette} />
    </group>
  )
}
