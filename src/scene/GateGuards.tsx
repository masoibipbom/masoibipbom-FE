import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Mesh,
  MeshStandardMaterial,
} from 'three'
import { characterUrl } from './characters'
import { createCloakGeometry } from './cloak'
import { mixedHex, type Palette } from './palette'
import { skyState } from './sky-state'
import { torchShare } from './torch'
import { mergePainted } from './vertex-paint'
import { GATE, GUARD_SPOTS } from './village-wall'
import {
  createVillager,
  disposeVillager,
  giveItem,
  holdOut,
  startAnimation,
  VILLAGER_MODEL,
  VILLAGER_SCALE,
  warmCloth,
} from './villager'

const GUARD_SCALE = VILLAGER_SCALE * 1.15
const IDLE_RATE = 0.6
const CLOTH_WARMTH = 1.4
const SPEAR_LOW = -0.27
const SPEAR_HIGH = 0.78

function spearGeometry(palette: Palette): BufferGeometry {
  const steel = new Color(palette.mist).lerp(new Color(palette.moonlight), 0.5)
  const length = SPEAR_HIGH - SPEAR_LOW
  return mergePainted([
    {
      geometry: new CylinderGeometry(0.014, 0.016, length, 5).translate(
        0,
        (SPEAR_HIGH + SPEAR_LOW) / 2,
        0,
      ),
      color: new Color(palette.wood),
    },
    {
      geometry: new ConeGeometry(0.05, 0.2, 4).scale(1, 1, 0.4).translate(0, SPEAR_HIGH + 0.1, 0),
      color: steel,
    },
    {
      geometry: new BoxGeometry(0.11, 0.025, 0.03).translate(0, SPEAR_HIGH - 0.01, 0),
      color: steel,
    },
  ])
}

type GuardProps = {
  readonly spot: (typeof GUARD_SPOTS)[number]
  readonly cloak: BufferGeometry
  readonly spear: BufferGeometry
  readonly spearMaterial: MeshStandardMaterial
  readonly palette: Palette
}

function Guard({ spot, cloak, spear, spearMaterial, palette }: GuardProps) {
  const gltf = useGLTF(characterUrl(VILLAGER_MODEL), false, false)
  const guard = useMemo(() => {
    const color = mixedHex(palette, 'stone', 'night-mid', 0.35)
    const villager = createVillager(gltf.scene, cloak, color, palette.amber)
    giveItem(villager, new Mesh(spear, spearMaterial))
    return villager
  }, [gltf.scene, cloak, spear, spearMaterial, palette])
  const { actions } = useAnimations(gltf.animations, guard.root)

  useEffect(() => {
    const idle = actions['idle']
    if (!idle) {
      return
    }
    startAnimation(idle, IDLE_RATE, spot.phase)
    return () => {
      idle.stop()
    }
  }, [actions, spot])

  useEffect(() => () => disposeVillager(guard), [guard])

  useFrame(() => {
    holdOut(guard, 1)
    warmCloth(guard, CLOTH_WARMTH * torchShare(skyState.nightness))
  })

  return (
    <primitive
      object={guard.root}
      position={[spot.x, 0, spot.z]}
      rotation={[0, spot.turn, 0]}
      scale={GUARD_SCALE}
    />
  )
}

export function GateGuards({ palette }: { palette: Palette }) {
  const cloak = useMemo(() => createCloakGeometry(palette), [palette])
  const spear = useMemo(() => spearGeometry(palette), [palette])
  const spearMaterial = useMemo(
    () => new MeshStandardMaterial({ vertexColors: true, flatShading: true }),
    [],
  )
  useEffect(
    () => () => {
      cloak.dispose()
      spear.dispose()
      spearMaterial.dispose()
    },
    [cloak, spear, spearMaterial],
  )
  return (
    <group position={[GATE.x, 0, GATE.z]} rotation={[0, GATE.facing, 0]}>
      {GUARD_SPOTS.map((spot) => (
        <Guard
          key={spot.x}
          spot={spot}
          cloak={cloak}
          spear={spear}
          spearMaterial={spearMaterial}
          palette={palette}
        />
      ))}
    </group>
  )
}
