import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BoxGeometry,
  type BufferGeometry,
  CanvasTexture,
  Color,
  type InstancedMesh,
  type MeshBasicMaterial,
  Object3D,
} from 'three'
import type { Prop } from './layout'
import type { Palette } from './palette'
import { skyState } from './sky-state'
import { mergePainted } from './vertex-paint'
import { lampSpots, type LightSpot, windowSpots } from './village-lights'

const WINDOW_GLOW = 1.5
const LAMP_GLOW = 2.6
const POOL_RADIUS = 2
const POOL_OPACITY = 0.3
const POOL_Y = 0.03
const POOL_TEXTURE_SIZE = 128

function placeInstances(mesh: InstancedMesh | null, spots: readonly LightSpot[], y?: number) {
  if (!mesh) {
    return
  }
  const dummy = new Object3D()
  spots.forEach((spot, index) => {
    dummy.position.set(spot.x, y ?? spot.y, spot.z)
    dummy.rotation.set(0, spot.rotation, 0)
    dummy.scale.setScalar(y === undefined ? spot.scale : 1)
    dummy.updateMatrix()
    mesh.setMatrixAt(index, dummy.matrix)
  })
  mesh.instanceMatrix.needsUpdate = true
  mesh.computeBoundingSphere()
}

function windowFrame(palette: Palette): BufferGeometry {
  const color = new Color(palette['stone-dark']).lerp(new Color(palette.wood), 0.35)
  const bar = (width: number, height: number, x: number, y: number) => ({
    geometry: new BoxGeometry(width, height, 0.03).translate(x, y, 0.005),
    color,
  })
  return mergePainted([
    bar(0.03, 0.28, -0.085, 0),
    bar(0.03, 0.28, 0.085, 0),
    bar(0.2, 0.03, 0, 0.13),
    bar(0.22, 0.04, 0, -0.13),
    bar(0.012, 0.24, 0, 0),
    bar(0.15, 0.012, 0, 0.02),
  ])
}

function poolTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = POOL_TEXTURE_SIZE
  canvas.height = POOL_TEXTURE_SIZE
  const context = canvas.getContext('2d')
  if (context) {
    const half = POOL_TEXTURE_SIZE / 2
    const gradient = context.createRadialGradient(half, half, 0, half, half, half)
    gradient.addColorStop(0, 'white')
    gradient.addColorStop(1, 'black')
    context.fillStyle = gradient
    context.fillRect(0, 0, POOL_TEXTURE_SIZE, POOL_TEXTURE_SIZE)
  }
  return new CanvasTexture(canvas)
}

export function VillageLights({
  props,
  palette,
}: {
  readonly props: readonly Prop[]
  readonly palette: Palette
}) {
  const windows = useMemo(() => windowSpots(props), [props])
  const lamps = useMemo(() => lampSpots(props), [props])
  const frame = useMemo(() => windowFrame(palette), [palette])
  const pool = useMemo(() => poolTexture(), [])
  const colors = useMemo(
    () => ({
      windowDay: new Color(palette['stone-dark']),
      windowNight: new Color(palette.amber).multiplyScalar(WINDOW_GLOW),
      lampDay: new Color(palette.mist),
      lampNight: new Color(palette.amber).multiplyScalar(LAMP_GLOW),
    }),
    [palette],
  )
  const panes = useRef<InstancedMesh>(null)
  const frames = useRef<InstancedMesh>(null)
  const bulbs = useRef<InstancedMesh>(null)
  const pools = useRef<InstancedMesh>(null)
  const paneMaterial = useRef<MeshBasicMaterial>(null)
  const bulbMaterial = useRef<MeshBasicMaterial>(null)
  const poolMaterial = useRef<MeshBasicMaterial>(null)

  useLayoutEffect(() => {
    placeInstances(panes.current, windows)
    placeInstances(frames.current, windows)
    placeInstances(bulbs.current, lamps)
    placeInstances(pools.current, lamps, POOL_Y)
  }, [windows, lamps])

  useEffect(() => () => frame.dispose(), [frame])
  useEffect(() => () => pool.dispose(), [pool])

  useFrame(() => {
    const { nightness } = skyState
    paneMaterial.current?.color.lerpColors(colors.windowDay, colors.windowNight, nightness)
    bulbMaterial.current?.color.lerpColors(colors.lampDay, colors.lampNight, nightness)
    if (poolMaterial.current) {
      poolMaterial.current.opacity = POOL_OPACITY * nightness
    }
    if (pools.current) {
      pools.current.visible = nightness > 0
    }
  })

  return (
    <group>
      <instancedMesh ref={panes} args={[undefined, undefined, windows.length]}>
        <planeGeometry args={[0.16, 0.25]} />
        <meshBasicMaterial ref={paneMaterial} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={frames} args={[frame, undefined, windows.length]} receiveShadow>
        <meshStandardMaterial vertexColors flatShading />
      </instancedMesh>
      <instancedMesh ref={bulbs} args={[undefined, undefined, lamps.length]}>
        <octahedronGeometry args={[0.08, 1]} />
        <meshBasicMaterial ref={bulbMaterial} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={pools} args={[undefined, undefined, lamps.length]}>
        <circleGeometry args={[POOL_RADIUS, 24]} onUpdate={(self) => self.rotateX(-Math.PI / 2)} />
        <meshBasicMaterial
          ref={poolMaterial}
          color={palette.amber}
          map={pool}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  )
}
