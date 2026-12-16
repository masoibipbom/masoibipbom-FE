import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  type AnimationAction,
  type BufferGeometry,
  Color,
  DoubleSide,
  type Group,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
} from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { type CharacterModel, characterUrl } from './characters'
import { createCloakGeometry } from './cloak'
import { mixedHex, type Palette } from './palette'
import { VILLAGE_PATH } from './village-plan'
import { type Wanderer, WANDERERS, wandererPose } from './wander-route'

const WANDERER_MODEL: CharacterModel = 'character-male-a'
const WANDERER_SCALE = 1.6
const WALK_RATE = 0.75
const SHADE = 0.35
const MAX_DELTA = 0.1

type Figure = { readonly root: Object3D; readonly materials: readonly MeshStandardMaterial[] }

function dress(scene: Object3D, cloak: BufferGeometry, cloth: string): Figure {
  const root = cloneSkinned(scene)
  const cloakMaterial = new MeshStandardMaterial({
    color: cloth,
    vertexColors: true,
    flatShading: true,
    side: DoubleSide,
  })
  const bodyMaterial = new MeshStandardMaterial({
    color: new Color(cloth).multiplyScalar(SHADE),
  })
  root.traverse((object) => {
    if (object instanceof Mesh) {
      object.visible = object.name === 'body-mesh'
      object.material = bodyMaterial
      object.castShadow = true
      object.receiveShadow = true
    }
  })
  const garment = new Mesh(cloak, cloakMaterial)
  garment.castShadow = true
  garment.receiveShadow = true
  root.getObjectByName('torso')?.add(garment)
  return { root, materials: [cloakMaterial, bodyMaterial] }
}

function startWalking(walk: AnimationAction, offset: number): void {
  walk.reset().setEffectiveTimeScale(WALK_RATE).play()
  walk.time = offset * walk.getClip().duration
}

type WalkerProps = {
  readonly wanderer: Wanderer
  readonly cloak: BufferGeometry
  readonly palette: Palette
}

function Walker({ wanderer, cloak, palette }: WalkerProps) {
  const gltf = useGLTF(characterUrl(WANDERER_MODEL), false, false)
  const figure = useMemo(
    () => dress(gltf.scene, cloak, mixedHex(palette, ...wanderer.cloth)),
    [gltf.scene, cloak, palette, wanderer],
  )
  const { actions } = useAnimations(gltf.animations, figure.root)
  const group = useRef<Group>(null)
  const elapsed = useRef(0)

  useEffect(() => {
    const walk = actions['walk']
    if (!walk) {
      return
    }
    startWalking(walk, wanderer.start)
    return () => {
      walk.stop()
    }
  }, [actions, wanderer])

  useEffect(
    () => () => {
      for (const material of figure.materials) {
        material.dispose()
      }
    },
    [figure],
  )

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, MAX_DELTA)
    const pose = wandererPose(VILLAGE_PATH, wanderer, elapsed.current)
    group.current?.position.set(pose.x, 0, pose.z)
    group.current?.rotation.set(0, pose.heading, 0)
  })

  return (
    <group ref={group}>
      <primitive object={figure.root} scale={WANDERER_SCALE} />
    </group>
  )
}

export function Wanderers({ palette }: { palette: Palette }) {
  const cloak = useMemo(() => createCloakGeometry(palette), [palette])
  useEffect(() => () => cloak.dispose(), [cloak])
  return WANDERERS.map((wanderer) => (
    <Walker key={wanderer.start} wanderer={wanderer} cloak={cloak} palette={palette} />
  ))
}
