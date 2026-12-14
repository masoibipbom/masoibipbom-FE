import { Html, useAnimations, useGLTF } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import { type Material, Mesh, type Object3D } from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { type CharacterModel, characterUrl } from './characters'
import type { Placement } from './layout'
import styles from './Avatar.module.css'

export type AvatarProps = {
  readonly placement: Placement
  readonly model: CharacterModel
  readonly pose: 'sit' | 'idle'
  readonly nickname: string
  readonly isYou: boolean
  readonly isHost: boolean
  readonly connected: boolean
}

const CHARACTER_SCALE = 1.6
const LABEL_HEIGHT = { sit: 1.05, idle: 1.3 }
const OFFLINE_OPACITY = 0.35

type CharacterInstance = {
  readonly root: Object3D
  readonly materials: readonly Material[]
}

function instantiate(scene: Object3D): CharacterInstance {
  const root = cloneSkinned(scene)
  const materials: Material[] = []
  root.traverse((object) => {
    if (object instanceof Mesh) {
      const source: Material | Material[] = object.material
      const own = Array.isArray(source)
        ? source.map((material) => material.clone())
        : source.clone()
      object.material = own
      materials.push(...(Array.isArray(own) ? own : [own]))
    }
  })
  return { root, materials }
}

function applyPresence(materials: readonly Material[], connected: boolean): void {
  for (const material of materials) {
    material.transparent = !connected
    material.opacity = connected ? 1 : OFFLINE_OPACITY
    material.needsUpdate = true
  }
}

export function Avatar({
  placement,
  model,
  pose,
  nickname,
  isYou,
  isHost,
  connected,
}: AvatarProps) {
  const gltf = useGLTF(characterUrl(model), false, false)
  const instance = useMemo(() => instantiate(gltf.scene), [gltf.scene])
  const { actions } = useAnimations(gltf.animations, instance.root)

  useEffect(() => {
    const action = actions[pose]
    action?.reset().play()
    return () => {
      action?.stop()
    }
  }, [actions, pose])

  useEffect(() => {
    applyPresence(instance.materials, connected)
  }, [instance, connected])

  useEffect(
    () => () => {
      for (const material of instance.materials) {
        material.dispose()
      }
    },
    [instance],
  )

  const labelClass = [
    styles.label,
    isYou && styles.you,
    isHost && styles.host,
    !connected && styles.offline,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <group position={[placement.x, 0, placement.z]} rotation={[0, placement.facing, 0]}>
      <primitive object={instance.root} scale={CHARACTER_SCALE} />
      <Html position={[0, LABEL_HEIGHT[pose], 0]} center pointerEvents="none" zIndexRange={[10, 0]}>
        <span className={labelClass}>{nickname}</span>
      </Html>
    </group>
  )
}
