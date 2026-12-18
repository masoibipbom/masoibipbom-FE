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
  type PointsMaterial,
} from 'three'
import { createFlowerGeometry, flowerPatches } from './flowers'
import { nearRiver } from './forest-layout'
import { densified, thinned, useQualityProfile } from './graphics-quality'
import { tuftPositions } from './grass-tuft'
import { nearHerd } from './herd'
import { type Scatter, groundScatter } from './layout'
import { mixedHex, type Palette } from './palette'
import { nightShare, skyState } from './sky-state'
import { fallenLeaves, mossClumps } from './soil-cover'
import { createLeafGeometry } from './fallen-leaf'
import { surfaceDetail } from './surface-detail'
import { joinHooks, type ShaderHooks } from './torch-glow'
import { swayHooks } from './wind'
import { nearRoads } from './village-path'
import { VILLAGE_ROADS } from './village-plan'

const NEAR_GRASS = 80
const FAR_GRASS = 110
const NEAR_RADIUS = 7.5
const STUMP_COUNT = 10
const BUSH_COUNT = 60
const HERD_CLEARANCE = 1.3
const FIREFLY_COUNT = 36
const FIREFLIES_FROM = 0.35
const FIREFLIES_FULL = 0.75
const FIREFLY_OPACITY = 0.9
const BUSH_DETAIL = joinHooks(
  surfaceDetail('leaf', { roof: 1, leaf: 1.5 }),
  swayHooks({ reach: 0.04, height: 0.6 }),
)
const GRASS_SWAY = swayHooks({ reach: 0.16, height: 0.85 })
const UPRIGHT_NORMALS: ShaderHooks = {
  onBeforeCompile: (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal = normalize(vNormal);',
    )
  },
  customProgramCacheKey: () => 'upright-normals',
}
const GRASS_HOOKS = joinHooks(GRASS_SWAY, UPRIGHT_NORMALS)
const FLOWER_SWAY = swayHooks({ reach: 0.07, height: 0.32 })
const ROUND_POINT: ShaderHooks = {
  onBeforeCompile: (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      diffuseColor.a *= 1.0 - smoothstep(0.25, 0.5, length(gl_PointCoord - 0.5));`,
    )
  },
  customProgramCacheKey: () => 'round-point',
}
const LEAF_LIFT = 0.035
const CLUMP_SCALE = 0.5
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
  return items.filter(
    (item) =>
      !nearRoads(VILLAGE_ROADS, item.x, item.z, margin) && !nearRiver(item.x, item.z, margin),
  )
}

function createTuftGeometry(): BufferGeometry {
  const positions = tuftPositions()
  const normals = positions.map((_, index) => (index % 3 === 1 ? 1 : 0))
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new BufferAttribute(normals, 3))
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
  const glow = useRef<PointsMaterial>(null)
  const seeds = useMemo(() => groundScatter(41, FIREFLY_COUNT, INNER_RADIUS, 16), [])
  const positions = useMemo(() => new Float32Array(FIREFLY_COUNT * 3), [])

  useFrame(({ clock }) => {
    const cloud = points.current
    if (!cloud) {
      return
    }
    const share = nightShare(skyState.nightness, FIREFLIES_FROM, FIREFLIES_FULL)
    cloud.visible = share > 0
    if (glow.current) {
      glow.current.opacity = FIREFLY_OPACITY * share
    }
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
        ref={glow}
        color={palette.sunrise}
        size={0.14}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        toneMapped={false}
        {...ROUND_POINT}
      />
    </points>
  )
}

export function Undergrowth({ palette }: { palette: Palette }) {
  const grass = useRef<InstancedMesh>(null)
  const flowers = useRef<InstancedMesh>(null)
  const clumps = useRef<InstancedMesh>(null)
  const leaves = useRef<InstancedMesh>(null)
  const stumps = useRef<InstancedMesh>(null)
  const bushes = useRef<InstancedMesh>(null)
  const [tuft] = useState(createTuftGeometry)
  const [leaf] = useState(createLeafGeometry)

  const flower = useMemo(() => createFlowerGeometry(palette), [palette])
  const { undergrowthShare } = useQualityProfile()

  useEffect(() => () => tuft.dispose(), [tuft])
  useEffect(() => () => leaf.dispose(), [leaf])
  useEffect(() => () => flower.dispose(), [flower])

  const grassLayer = useMemo<Layer>(
    () => ({
      items: thinned(
        offPath(
          [
            ...groundScatter(
              11,
              densified(NEAR_GRASS, undergrowthShare),
              INNER_RADIUS,
              NEAR_RADIUS,
            ),
            ...groundScatter(12, densified(FAR_GRASS, undergrowthShare), NEAR_RADIUS, OUTER_RADIUS),
          ],
          0,
        ),
        undergrowthShare,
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
    [palette, undergrowthShare],
  )
  const clumpLayer = useMemo<Layer>(
    () => ({
      items: offPath(mossClumps(), 0),
      lift: 0,
      baseScale: [CLUMP_SCALE * 1.5, CLUMP_SCALE, CLUMP_SCALE * 1.5],
      tilt: 0.1,
      colors: [
        faded(palette, 'moss', 0.2),
        faded(palette, 'moss', 0.35),
        faded(palette, 'moss-deep', 0.15),
      ],
    }),
    [palette],
  )
  const leafLayer = useMemo<Layer>(
    () => ({
      items: fallenLeaves().filter(({ x, z }) => !nearRiver(x, z, 0)),
      lift: LEAF_LIFT,
      baseScale: [1, 1, 1],
      tilt: 0.16,
      colors: [
        faded(palette, 'amber', 0.45),
        mixedHex(palette, 'wood', 'wolf', 0.3),
        faded(palette, 'dawn', 0.5),
        faded(palette, 'wood', 0.1),
      ],
    }),
    [palette],
  )
  const flowerLayer = useMemo<Layer>(
    () => ({
      items: thinned(offPath(flowerPatches(undergrowthShare), 0), undergrowthShare),
      lift: 0,
      baseScale: [1.15, 1.15, 1.15],
      tilt: 0.12,
      colors: [
        faded(palette, 'sunrise', 0.15),
        faded(palette, 'moonlight', 0.15),
        faded(palette, 'amber', 0.2),
        faded(palette, 'dawn', 0.15),
      ],
    }),
    [palette, undergrowthShare],
  )
  const stumpLayer = useMemo<Layer>(
    () => ({
      items: offPath(groundScatter(37, STUMP_COUNT, 7, 18), 0.3).filter(
        ({ x, z }) => !nearHerd(x, z, HERD_CLEARANCE),
      ),
      lift: 0.15,
      baseScale: [1, 1, 1],
      tilt: 0.05,
      colors: [palette.wood],
    }),
    [palette],
  )

  useInstances(grass, grassLayer)
  useInstances(flowers, flowerLayer)
  useInstances(clumps, clumpLayer)
  useInstances(leaves, leafLayer)
  const bushLayer = useMemo<Layer>(
    () => ({
      items: offPath(groundScatter(53, BUSH_COUNT, 4.5, OUTER_RADIUS), 0.4).filter(
        ({ x, z }) => !nearHerd(x, z, HERD_CLEARANCE),
      ),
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
        <meshStandardMaterial side={DoubleSide} {...GRASS_HOOKS} />
      </instancedMesh>
      <instancedMesh ref={clumps} args={[tuft, undefined, clumpLayer.items.length]} receiveShadow>
        <meshStandardMaterial side={DoubleSide} {...GRASS_HOOKS} />
      </instancedMesh>
      <instancedMesh ref={leaves} args={[leaf, undefined, leafLayer.items.length]} receiveShadow>
        <meshStandardMaterial side={DoubleSide} flatShading />
      </instancedMesh>
      <instancedMesh
        ref={flowers}
        args={[flower, undefined, flowerLayer.items.length]}
        receiveShadow
      >
        <meshStandardMaterial vertexColors side={DoubleSide} flatShading {...FLOWER_SWAY} />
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
        <meshStandardMaterial flatShading {...BUSH_DETAIL} />
      </instancedMesh>
      <Fireflies palette={palette} />
    </group>
  )
}
