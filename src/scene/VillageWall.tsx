import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  type InstancedMesh,
  type MeshBasicMaterial,
  Object3D,
  OctahedronGeometry,
} from 'three'
import { GateTorches } from './GateTorches'
import type { Palette } from './palette'
import { skyState } from './sky-state'
import { surfaceDetail } from './surface-detail'
import { createTorchGlow, joinHooks } from './torch-glow'
import { flicker, torchShare } from './torch'
import { mergePainted, type PaintedPart } from './vertex-paint'
import { atGate, GATE, GATE_TORCHES, PANEL_WIDTH, wallPanels } from './village-wall'

const GLOW_SPOTS = GATE_TORCHES.map(({ x, y, z }) => {
  const spot = atGate(x, z + 0.9)
  return [spot.x, y + 1.3, spot.z] as const
})
const GATE_GLOW = { reach: 7, falloff: 0.3, strength: 7 }
const ROOF_DETAIL = surfaceDetail('roof-attribute', { roof: 0.8, leaf: 1 })
const LOG_HEIGHTS = [2.5, 2.8, 2.6, 2.9, 2.55] as const
const LOG_SIDES = 5
const LOG_TIP = 0.45
const LOG_LEAN = 0.03
const TOWER_X = 2.5
const DOOR_OPEN = 1.5
const LANTERN_GLOW = 3

type Tone = (from: keyof Palette, to: keyof Palette, share: number) => Color

function toneOf(palette: Palette): Tone {
  return (from, to, share) => new Color(palette[from]).lerp(new Color(palette[to]), share)
}

function panelGeometry(palette: Palette): BufferGeometry {
  const tone = toneOf(palette)
  const spacing = PANEL_WIDTH / LOG_HEIGHTS.length
  const parts: PaintedPart[] = LOG_HEIGHTS.flatMap((height, index) => {
    const x = (index - (LOG_HEIGHTS.length - 1) / 2) * spacing
    const radius = spacing * 0.54
    const color = tone('wood', 'stone-dark', 0.35 + ((index * 3) % 5) * 0.08)
    return [
      {
        geometry: new CylinderGeometry(radius * 0.94, radius, height, LOG_SIDES, 1, true)
          .translate(0, height / 2, 0)
          .rotateY(index * 1.3)
          .translate(x, 0, index % 2 === 0 ? LOG_LEAN : -LOG_LEAN),
        color,
      },
      {
        geometry: new ConeGeometry(radius * 0.94, LOG_TIP, LOG_SIDES, 1, true)
          .translate(0, height + LOG_TIP / 2, 0)
          .rotateY(index * 1.3)
          .translate(x, 0, index % 2 === 0 ? LOG_LEAN : -LOG_LEAN),
        color: tone('wood', 'mist', 0.15),
      },
    ]
  })
  for (const y of [0.8, 1.9]) {
    parts.push({
      geometry: new BoxGeometry(PANEL_WIDTH + 0.1, 0.16, 0.1).translate(0, y, 0.24),
      color: tone('wood', 'stone-dark', 0.75),
    })
  }
  return mergePainted(parts)
}

function gateGeometry(palette: Palette): BufferGeometry {
  const tone = toneOf(palette)
  const timber = tone('wood', 'mist', 0.12)
  const beam = tone('wood', 'stone-dark', 0.35)
  const plank = tone('wood', 'mist', 0.25)
  const roof = tone('moss-deep', 'wood', 0.4)
  const iron = tone('stone-dark', 'night', 0.4)
  const parts: PaintedPart[] = []
  const box = (size: [number, number, number], at: [number, number, number], color: Color) =>
    parts.push({ geometry: new BoxGeometry(...size).translate(...at), color })

  for (const side of [-1, 1]) {
    const x = side * TOWER_X
    box([1.7, 0.6, 1.7], [x, 0.3, 0], tone('stone', 'mist', 0.15))
    box([1.5, 0.6, 1.5], [x, 0.9, 0], tone('stone', 'mist', 0.35))
    box([1.15, 3.2, 1.15], [x, 2.8, 0], timber)
    for (const cornerX of [-0.58, 0.58]) {
      for (const cornerZ of [-0.58, 0.58]) {
        box([0.2, 3.5, 0.2], [x + cornerX, 2.9, cornerZ], beam)
      }
    }
    box([1.6, 0.2, 1.6], [x, 4.5, 0], beam)
    parts.push({
      geometry: new ConeGeometry(1.45, 1.9, 4).rotateY(Math.PI / 4).translate(x, 5.55, 0),
      color: roof,
      roof: true,
    })
    const leaf = [
      { size: [1.55, 2.9, 0.12] as const, y: 1.5, z: 0, color: plank },
      { size: [1.58, 0.14, 0.18] as const, y: 0.7, z: 0, color: iron },
      { size: [1.58, 0.14, 0.18] as const, y: 2.3, z: 0, color: iron },
    ]
    for (const { size, y, z, color } of leaf) {
      parts.push({
        geometry: new BoxGeometry(...size)
          .translate((-side * size[0]) / 2, y, z)
          .rotateY(side * DOOR_OPEN)
          .translate(side * 1.7, 0, 0.3),
        color,
      })
    }
    parts.push({
      geometry: new BoxGeometry(3.9, 0.12, 0.95)
        .translate(0, 0, side * 0.42)
        .rotateX(side * 0.7)
        .translate(0, 4.85, 0),
      color: roof,
      roof: true,
    })
    box([0.05, 0.4, 0.05], [side * 1.1, 3.1, 0.45], iron)
    box([0.34, 0.5, 0.06], [x, 2.6, 0.62], iron)
    box([0.08, 0.08, 0.4], [x, 2.75, 0.82], iron)
    box([0.2, 0.08, 0.2], [x, 2.75, 1.0], iron)
  }
  box([3.9, 0.34, 0.5], [0, 3.45, 0], beam)
  box([3.7, 0.55, 0.3], [0, 3.9, 0], plank)
  box([3.9, 0.24, 0.5], [0, 4.3, 0], beam)
  for (let index = 0; index < 7; index += 1) {
    parts.push({
      geometry: new ConeGeometry(0.09, 0.4, 4)
        .rotateX(Math.PI)
        .translate((index - 3) * 0.45, 3.1, 0),
      color: iron,
    })
  }
  return mergePainted(parts)
}

function lanternGeometry(): BufferGeometry {
  const white = new Color(1, 1, 1)
  return mergePainted(
    [-1, 1].map((side) => ({
      geometry: new OctahedronGeometry(0.17, 1).translate(side * 1.1, 2.8, 0.45),
      color: white,
    })),
  )
}

export function VillageWall({ palette }: { palette: Palette }) {
  const panels = useMemo(() => wallPanels(), [])
  const panel = useMemo(() => panelGeometry(palette), [palette])
  const gate = useMemo(() => gateGeometry(palette), [palette])
  const lantern = useMemo(() => lanternGeometry(), [])
  const glow = useMemo(
    () => ({
      torch: new Color(palette.amber),
      day: new Color(palette.mist),
      night: new Color(palette.amber).multiplyScalar(LANTERN_GLOW),
    }),
    [palette],
  )
  const torchGlow = useMemo(() => createTorchGlow(GLOW_SPOTS, GATE_GLOW), [])
  const gateHooks = useMemo(() => joinHooks(ROOF_DETAIL, torchGlow.hooks), [torchGlow])
  const wall = useRef<InstancedMesh>(null)
  const lanternMaterial = useRef<MeshBasicMaterial>(null)

  useEffect(
    () => () => {
      panel.dispose()
      gate.dispose()
      lantern.dispose()
    },
    [panel, gate, lantern],
  )

  useLayoutEffect(() => {
    const mesh = wall.current
    if (!mesh) {
      return
    }
    const dummy = new Object3D()
    panels.forEach(({ x, z, facing }, index) => {
      dummy.position.set(x, -((index * 7) % 5) * 0.06, z)
      dummy.rotation.set(0, facing, 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [panels])

  useFrame(({ clock }) => {
    torchGlow.shine(torchShare(skyState.nightness) * flicker(clock.elapsedTime), glow.torch)
    lanternMaterial.current?.color.lerpColors(glow.day, glow.night, skyState.nightness)
  })

  return (
    <group>
      <instancedMesh ref={wall} args={[panel, undefined, panels.length]}>
        <meshStandardMaterial vertexColors flatShading {...torchGlow.hooks} />
      </instancedMesh>
      <group position={[GATE.x, 0, GATE.z]} rotation={[0, GATE.facing, 0]}>
        <mesh geometry={gate}>
          <meshStandardMaterial vertexColors flatShading {...gateHooks} />
        </mesh>
        <mesh geometry={lantern}>
          <meshBasicMaterial ref={lanternMaterial} toneMapped={false} />
        </mesh>
        <GateTorches palette={palette} />
      </group>
    </group>
  )
}
