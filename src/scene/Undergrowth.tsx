import { useFrame } from '@react-three/fiber'
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  type InstancedMesh,
  Object3D,
  type Points,
} from 'three'
import { tuftPositions } from './grass-tuft'
import { type Scatter, groundScatter } from './layout'
import { mixedHex, type Palette } from './palette'
import { skyState } from './sky-state'
import { nearPath } from './village-path'
import { VILLAGE_PATH } from './village-plan'

const NEAR_GRASS = 80
const FAR_GRASS = 110
const NEAR_RADIUS = 7.5
const FLOWER_COUNT = 70
const STUMP_COUNT = 10
const BUSH_COUNT = 60
const FIREFLY_COUNT = 36
const FIREFLY_NIGHTNESS = 0.5
const INNER_RADIUS = 3.5
const OUTER_RADIUS = 22

type Layer = {
  readonly items: readonly Scatter[]
  readonly lift: number
  readonly baseScale: [number, number, number]
  readonly tilt: number
  readonly colors: readonly [string, ...string[]]
}

function faded(palette: Palette, key: keyof Palette, share: number): string {
  return mixedHex(palette, key, 'stone-dark', share)
}

function offPath(items: readonly Scatter[], margin: number): Scatter[] {
  return items.filter((item) => !nearPath(VILLAGE_PATH, item.x, item.z, margin))
}

function createTuftGeometry(): BufferGeometry {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(tuftPositions(), 3))
  geometry.computeVertexNormals()
  return geometry
}

function useInstances(mesh: RefObject<InstancedMesh | null>, layer: Layer): void {
  useLayoutEffect(() => {
    if (mesh.current) {
      fillInstances(mesh.current, layer)
    }
  }, [mesh, layer])
}

function fillInstances(target: InstancedMesh, layer: Layer): void {
  const dummy = new Object3D()
  const color = new Color()
  layer.items.forEach((item, index) => {
    dummy.position.set(item.x, layer.lift * item.scale, item.z)
    dummy.rotation.set(layer.tilt * (item.variant - 1.5), item.rotation, 0)
    dummy.scale.set(
      layer.baseScale[0] * item.scale,
      layer.baseScale[1] * item.scale,
      layer.baseScale[2] * item.scale,
    )
    dummy.updateMatrix()
    target.setMatrixAt(index, dummy.matrix)
    target.setColorAt(
      index,
      color.set(layer.colors[item.variant % layer.colors.length] ?? layer.colors[0]),
    )
  })
  target.instanceMatrix.needsUpdate = true
  if (target.instanceColor) {
    target.instanceColor.needsUpdate = true
  }
}

function Fireflies({ palette }: { palette: Palette }) {
  const points = useRef<Points>(null)
  const seeds = useMemo(() => groundScatter(41, FIREFLY_COUNT, INNER_RADIUS, 16), [])
  const positions = useMemo(() => new Float32Array(FIREFLY_COUNT * 3), [])

  useFrame(({ clock }) => {
    const cloud = points.current
    if (!cloud) {
      return
    }
    cloud.visible = skyState.nightness >= FIREFLY_NIGHTNESS
    if (!cloud.visible) {
      return
    }
    const attribute = cloud.geometry.getAttribute('position')
    if (!(attribute instanceof BufferAttribute)) {
      return
    }
    const time = clock.elapsedTime
    seeds.forEach((seed, index) => {
      const phase = seed.rotation
      attribute.setXYZ(
        index,
        seed.x + Math.sin(time * 0.4 + phase) * 0.6,
        0.8 + seed.scale + Math.sin(time * 0.9 + phase * 2) * 0.35,
        seed.z + Math.cos(time * 0.35 + phase) * 0.6,
      )
    })
    attribute.needsUpdate = true
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={palette.sunrise}
        size={0.14}
        sizeAttenuation
        transparent
        opacity={0.9}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  )
}

export function Undergrowth({ palette }: { palette: Palette }) {
  const grass = useRef<InstancedMesh>(null)
  const flowers = useRef<InstancedMesh>(null)
  const stumps = useRef<InstancedMesh>(null)
  const bushes = useRef<InstancedMesh>(null)
  const [tuft] = useState(createTuftGeometry)

  useEffect(() => () => tuft.dispose(), [tuft])

  const grassLayer = useMemo<Layer>(
    () => ({
      items: offPath(
        [
          ...groundScatter(11, NEAR_GRASS, INNER_RADIUS, NEAR_RADIUS),
          ...groundScatter(12, FAR_GRASS, NEAR_RADIUS, OUTER_RADIUS),
        ],
        0,
      ),
      lift: 0,
      baseScale: [1.3, 1.3, 1.3],
      tilt: 0.08,
      colors: [
        faded(palette, 'moss', 0.45),
        faded(palette, 'moss-deep', 0.4),
        faded(palette, 'moss', 0.6),
      ],
    }),
    [palette],
  )
  const flowerLayer = useMemo<Layer>(
    () => ({
      items: offPath(groundScatter(23, FLOWER_COUNT, 5, OUTER_RADIUS), 0),
      lift: 0.1,
      baseScale: [1, 1, 1],
      tilt: 0,
      colors: [
        faded(palette, 'sunrise', 0.5),
        faded(palette, 'mist', 0.2),
        faded(palette, 'amber', 0.55),
      ],
    }),
    [palette],
  )
  const stumpLayer = useMemo<Layer>(
    () => ({
      items: offPath(groundScatter(37, STUMP_COUNT, 7, 18), 0.3),
      lift: 0.15,
      baseScale: [1, 1, 1],
      tilt: 0.05,
      colors: [palette.wood],
    }),
    [palette],
  )

  useInstances(grass, grassLayer)
  useInstances(flowers, flowerLayer)
  const bushLayer = useMemo<Layer>(
    () => ({
      items: offPath(groundScatter(53, BUSH_COUNT, 4.5, OUTER_RADIUS), 0.4),
      lift: 0.18,
      baseScale: [1, 0.65, 1],
      tilt: 0,
      colors: [faded(palette, 'moss-deep', 0.5), faded(palette, 'moss', 0.65)],
    }),
    [palette],
  )

  useInstances(stumps, stumpLayer)
  useInstances(bushes, bushLayer)

  return (
    <group>
      <instancedMesh ref={grass} args={[tuft, undefined, grassLayer.items.length]} receiveShadow>
        <meshStandardMaterial side={DoubleSide} flatShading />
      </instancedMesh>
      <instancedMesh
        ref={flowers}
        args={[undefined, undefined, flowerLayer.items.length]}
        receiveShadow
      >
        <icosahedronGeometry args={[0.08, 0]} />
        <meshStandardMaterial flatShading />
      </instancedMesh>
      <instancedMesh
        ref={stumps}
        args={[undefined, undefined, stumpLayer.items.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.22, 0.28, 0.3, 7]} />
        <meshStandardMaterial flatShading />
      </instancedMesh>
      <instancedMesh
        ref={bushes}
        args={[undefined, undefined, bushLayer.items.length]}
        castShadow
        receiveShadow
      >
        <icosahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial flatShading />
      </instancedMesh>
      <Fireflies palette={palette} />
    </group>
  )
}
