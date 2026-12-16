import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { BufferGeometry, Group, Mesh, Object3D } from 'three'
import { characterUrl } from './characters'
import { createCloakGeometry } from './cloak'
import { walkHeight } from './forest-layout'
import { mixedHex, type Palette } from './palette'
import { skyState } from './sky-state'
import { createTorchKit, flicker, shinePools, type TorchKit, torchShare } from './torch'
import { WALKING_ROUTE } from './village-plan'
import {
  createVillager,
  disposeVillager,
  giveItem,
  holdOut,
  startAnimation,
  type Villager,
  VILLAGER_MODEL,
  VILLAGER_SCALE,
  warmCloth,
} from './villager'
import { type Activity, type Wanderer, WANDERERS, wandererPose } from './wander-route'

const CLIPS: Readonly<Record<Activity, { readonly name: string; readonly rate: number }>> = {
  walk: { name: 'walk', rate: 0.75 },
  look: { name: 'idle', rate: 0.8 },
}
const FADE_SECS = 0.35
const MAX_DELTA = 0.1
const POOL_Y = 0.035
const POOL_AHEAD = 0.3
const POOL_OPACITY = 0.6
const TORCH_PHASES = 40

type Figure = {
  readonly villager: Villager
  readonly torch: Mesh
  readonly flame: Mesh
  readonly pool: Mesh
}

function equip(scene: Object3D, cloak: BufferGeometry, color: string, kit: TorchKit, glow: string) {
  const villager = createVillager(scene, cloak, color, glow)
  const { torch, flame } = kit.createTorch()
  giveItem(villager, torch)
  const pool = kit.createPool()
  pool.position.set(0, POOL_Y, POOL_AHEAD)
  return { villager, torch, flame, pool }
}

function carryTorch({ villager, torch, flame, pool }: Figure, share: number, time: number): void {
  const lit = share > 0
  torch.visible = lit
  pool.visible = lit
  warmCloth(villager, share * flicker(time))
  if (lit) {
    holdOut(villager, share)
    flame.scale.set(share, share * flicker(time), share)
    pool.scale.setScalar(0.95 + flicker(time) * 0.05)
  }
}

type WalkerProps = {
  readonly wanderer: Wanderer
  readonly cloak: BufferGeometry
  readonly kit: TorchKit
  readonly palette: Palette
}

function Walker({ wanderer, cloak, kit, palette }: WalkerProps) {
  const gltf = useGLTF(characterUrl(VILLAGER_MODEL), false, false)
  const figure = useMemo<Figure>(
    () => equip(gltf.scene, cloak, mixedHex(palette, ...wanderer.cloth), kit, palette.amber),
    [gltf.scene, cloak, kit, palette, wanderer],
  )
  const { actions } = useAnimations(gltf.animations, figure.villager.root)
  const group = useRef<Group>(null)
  const elapsed = useRef(0)
  const activity = useRef<Activity | null>(null)

  useEffect(() => {
    const clips = Object.values(actions)
    return () => {
      activity.current = null
      clips.forEach((clip) => clip?.stop())
    }
  }, [actions])

  useEffect(() => () => disposeVillager(figure.villager), [figure])

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, MAX_DELTA)
    const pose = wandererPose(WALKING_ROUTE, wanderer, elapsed.current)
    if (activity.current !== pose.activity) {
      const before = activity.current && actions[CLIPS[activity.current].name]
      before?.fadeOut(FADE_SECS)
      const next = CLIPS[pose.activity]
      const clip = actions[next.name]
      if (clip) {
        startAnimation(clip, next.rate, wanderer.start)
        clip.fadeIn(before ? FADE_SECS : 0)
      }
      activity.current = pose.activity
    }
    group.current?.position.set(pose.x, walkHeight(pose.x, pose.z), pose.z)
    group.current?.rotation.set(0, pose.heading, 0)
    carryTorch(
      figure,
      torchShare(skyState.nightness),
      elapsed.current + wanderer.start * TORCH_PHASES,
    )
  })

  return (
    <group ref={group}>
      <primitive object={figure.villager.root} scale={VILLAGER_SCALE} />
      <primitive object={figure.pool} />
    </group>
  )
}

export function Wanderers({ palette }: { palette: Palette }) {
  const cloak = useMemo(() => createCloakGeometry(palette), [palette])
  const kit = useMemo(() => createTorchKit(palette), [palette])
  useEffect(() => () => cloak.dispose(), [cloak])
  useEffect(() => () => kit.dispose(), [kit])
  useFrame(() => shinePools(kit, POOL_OPACITY * torchShare(skyState.nightness)))
  return WANDERERS.map((wanderer) => (
    <Walker key={wanderer.start} wanderer={wanderer} cloak={cloak} kit={kit} palette={palette} />
  ))
}
