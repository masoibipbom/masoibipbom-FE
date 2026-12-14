import { Html, useAnimations, useGLTF } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import { type AnimationAction, LoopOnce, type Material, Mesh, type Object3D } from 'three'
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
  readonly alive: boolean
}

const CHARACTER_SCALE = 1.6
const LABEL_HEIGHT = { sit: 1.05, idle: 1.3, die: 0.55 }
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

function holdLastFrame(action: AnimationAction, skipToEnd: boolean): void {
  action.setLoop(LoopOnce, 1)
  action.clampWhenFinished = true
  if (skipToEnd) {
    action.time = action.getClip().duration
  }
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
  alive,
}: AvatarProps) {
  const gltf = useGLTF(characterUrl(model), false, false)
  const instance = useMemo(() => instantiate(gltf.scene), [gltf.scene])
  const { actions } = useAnimations(gltf.animations, instance.root)

  const deadOnMount = useRef(!alive)

  useEffect(() => {
    const action = actions[alive ? pose : 'die']
    if (!action) {
      return
    }
    action.reset()
    if (!alive) {
      holdLastFrame(action, deadOnMount.current)
    }
    deadOnMount.current = false
    action.play()
    return () => {
      action.stop()
    }
  }, [actions, pose, alive])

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
    !alive && styles.dead,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <group position={[placement.x, 0, placement.z]} rotation={[0, placement.facing, 0]}>
      <primitive object={instance.root} scale={CHARACTER_SCALE} />
      <Html
        position={[0, LABEL_HEIGHT[alive ? pose : 'die'], 0]}
        center
        pointerEvents="none"
        zIndexRange={[10, 0]}
      >
        <span className={labelClass}>{nickname}</span>
      </Html>
    </group>
  )
}
