import { Html, useAnimations, useGLTF } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  type AnimationAction,
  type BufferGeometry,
  LoopOnce,
  type Material,
  Mesh,
  type Object3D,
  TextureLoader,
} from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { SkullIcon } from '../components/SkullIcon'
import { attachFaceMask } from '../faces/face-mask'
import { useFaceUrl } from '../faces/face-store'
import { ChatBubble } from './ChatBubble'
import { type CharacterModel, characterUrl } from './characters'
import type { Placement } from './layout'
import { NameTag } from './NameTag'
import { requestPortrait } from './portrait-studio'
import { FIRE_SHADOW_LAYER } from './shadows'
import styles from './Avatar.module.css'

export type AvatarPose = 'sit' | 'idle' | 'emote-yes'

export type AvatarProps = {
  readonly playerId: string
  readonly placement: Placement
  readonly model: CharacterModel
  readonly pose: AvatarPose
  readonly nickname: string
  readonly nameColor?: string | undefined
  readonly isYou: boolean
  readonly isHost: boolean
  readonly connected: boolean
  readonly alive: boolean
  readonly role?: string | null
  readonly focused?: boolean
}

const CHARACTER_SCALE = 1.6
const LABEL_HEIGHT = { sit: 1.05, idle: 1.3, 'emote-yes': 1.4, die: 0.55 }
const OFFLINE_OPACITY = 0.35

type CharacterInstance = {
  readonly root: Object3D
  readonly materials: readonly Material[]
  readonly meshes: readonly Mesh[]
  readonly head: BufferGeometry | null
}

function instantiate(scene: Object3D): CharacterInstance {
  const root = cloneSkinned(scene)
  const materials: Material[] = []
  const meshes: Mesh[] = []
  root.traverse((object) => {
    if (object instanceof Mesh) {
      object.castShadow = true
      object.receiveShadow = true
      object.layers.enable(FIRE_SHADOW_LAYER)
      meshes.push(object)
      const source: Material | Material[] = object.material
      const own = Array.isArray(source)
        ? source.map((material) => material.clone())
        : source.clone()
      object.material = own
      materials.push(...(Array.isArray(own) ? own : [own]))
    }
  })
  const headMesh = root.getObjectByName('head-mesh')
  return { root, materials, meshes, head: headMesh instanceof Mesh ? headMesh.geometry : null }
}

function holdLastFrame(action: AnimationAction, skipToEnd: boolean): void {
  action.setLoop(LoopOnce, 1)
  action.clampWhenFinished = true
  if (skipToEnd) {
    action.time = action.getClip().duration
  }
}

function applyPresence(
  instance: CharacterInstance,
  connected: boolean,
  face: Material | null,
): void {
  for (const mesh of instance.meshes) {
    mesh.castShadow = connected
  }
  for (const material of face ? [...instance.materials, face] : instance.materials) {
    material.transparent = !connected
    material.opacity = connected ? 1 : OFFLINE_OPACITY
    material.needsUpdate = true
  }
}

export function Avatar({
  playerId,
  placement,
  model,
  pose,
  nickname,
  nameColor,
  isYou,
  isHost,
  connected,
  alive,
  role = null,
  focused = false,
}: AvatarProps) {
  const gltf = useGLTF(characterUrl(model), false, false)
  const instance = useMemo(() => instantiate(gltf.scene), [gltf.scene])
  const { actions } = useAnimations(gltf.animations, instance.root)

  useEffect(() => {
    requestPortrait(model, gltf.scene, gltf.animations)
  }, [model, gltf])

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

  const faceUrl = useFaceUrl(playerId)
  const [faceMaterial, setFaceMaterial] = useState<Material | null>(null)

  useEffect(() => {
    const headGeometry = instance.head
    if (faceUrl === null || headGeometry === null) {
      return
    }
    let cancelled = false
    let detach: (() => void) | null = null
    const texture = new TextureLoader().load(faceUrl, (loaded) => {
      if (cancelled) {
        return
      }
      const mask = attachFaceMask(instance.root, gltf.scene, headGeometry, loaded)
      if (mask) {
        detach = mask.detach
        setFaceMaterial(mask.material)
      }
    })
    return () => {
      cancelled = true
      detach?.()
      texture.dispose()
      setFaceMaterial(null)
    }
  }, [faceUrl, instance, gltf.scene])

  useEffect(() => {
    applyPresence(instance, connected, faceMaterial)
  }, [instance, connected, faceMaterial])

  useEffect(
    () => () => {
      for (const material of instance.materials) {
        material.dispose()
      }
    },
    [instance],
  )

  const labelHeight = LABEL_HEIGHT[alive ? pose : 'die']
  const labelClass = [
    styles.label,
    isYou && styles.you,
    isYou && nameColor && styles.marked,
    isHost && styles.host,
    !connected && styles.offline,
    !alive && styles.dead,
    focused && styles.focused,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <group position={[placement.x, 0, placement.z]} rotation={[0, placement.facing, 0]}>
      <primitive object={instance.root} scale={CHARACTER_SCALE} />
      <Html position={[0, labelHeight, 0]} center pointerEvents="none" zIndexRange={[10, 0]}>
        <NameTag placement={placement} height={labelHeight}>
          {!alive && (
            <span className={styles.skull}>
              <SkullIcon />
            </span>
          )}
          <span className={labelClass} style={nameColor ? { color: nameColor } : undefined}>
            {nickname}
          </span>
          {role !== null && (
            <span className={styles.role} data-role>
              {role}
            </span>
          )}
        </NameTag>
      </Html>
      <ChatBubble playerId={playerId} speaker={nickname} height={labelHeight} />
    </group>
  )
}
