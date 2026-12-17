import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  Raycaster,
  SRGBColorSpace,
  type Texture,
  Vector3,
} from 'three'
import { FACE_ASPECT } from './crop'

export const MASK_CENTER_Y = 0.475
export const MASK_HEIGHT = 0.25
export const MASK_WIDTH = MASK_HEIGHT * FACE_ASPECT
export const MASK_GAP = 0.006
export const FEATURE_RELIEF = 0.02
export const FALLBACK_DEPTH = 0.17
const MASK_RINGS = 10
const MASK_SEGMENTS = 40
const RAY_START = 2
const DEPTH_STEP = 1000

const depthCache = new WeakMap<BufferGeometry, Float32Array>()

export function ovalGeometry(): BufferGeometry {
  const positions = [0, 0, 0]
  const uvs = [0.5, 0.5]
  for (let ring = 1; ring <= MASK_RINGS; ring += 1) {
    const radius = ring / MASK_RINGS / 2
    for (let segment = 0; segment < MASK_SEGMENTS; segment += 1) {
      const angle = (segment / MASK_SEGMENTS) * Math.PI * 2
      const u = radius * Math.cos(angle)
      const v = radius * Math.sin(angle)
      positions.push(u * MASK_WIDTH, v * MASK_HEIGHT, 0)
      uvs.push(u + 0.5, v + 0.5)
    }
  }
  const vertex = (ring: number, segment: number) =>
    1 + (ring - 1) * MASK_SEGMENTS + (segment % MASK_SEGMENTS)
  const indices: number[] = []
  for (let segment = 0; segment < MASK_SEGMENTS; segment += 1) {
    indices.push(0, vertex(1, segment), vertex(1, segment + 1))
  }
  for (let ring = 1; ring < MASK_RINGS; ring += 1) {
    for (let segment = 0; segment < MASK_SEGMENTS; segment += 1) {
      const inner = vertex(ring, segment)
      const innerNext = vertex(ring, segment + 1)
      const outer = vertex(ring + 1, segment)
      const outerNext = vertex(ring + 1, segment + 1)
      indices.push(inner, outer, outerNext, inner, outerNext, innerNext)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  return geometry
}

function mostCommon(values: readonly number[]): number {
  const counts = new Map<number, number>()
  let best = values[0] ?? FALLBACK_DEPTH
  let bestCount = 0
  for (const value of values) {
    const key = Math.round(value * DEPTH_STEP)
    const count = (counts.get(key) ?? 0) + 1
    counts.set(key, count)
    if (count > bestCount) {
      bestCount = count
      best = key / DEPTH_STEP
    }
  }
  return best
}

export function faceDepths(headGeometry: BufferGeometry, oval: BufferGeometry): Float32Array {
  const cached = depthCache.get(headGeometry)
  if (cached !== undefined) {
    return cached
  }
  const position = oval.getAttribute('position')
  const probeMaterial = new MeshBasicMaterial({ side: DoubleSide })
  const target = new Mesh(headGeometry, probeMaterial)
  const ray = new Raycaster()
  const origin = new Vector3()
  const back = new Vector3(0, 0, -1)
  const hits: (number | null)[] = []
  for (let index = 0; index < position.count; index += 1) {
    ray.set(origin.set(position.getX(index), position.getY(index) + MASK_CENTER_Y, RAY_START), back)
    hits.push(ray.intersectObject(target, false)[0]?.point.z ?? null)
  }
  probeMaterial.dispose()
  const surface = hits.filter((hit) => hit !== null)
  const skin = mostCommon(surface)
  const front = Math.max(skin, ...surface.filter((hit) => hit <= skin + FEATURE_RELIEF))
  const relief = front - skin
  const depths = new Float32Array(
    hits.map((hit) => (hit === null ? front : Math.min(front, hit + relief)) + MASK_GAP),
  )
  depthCache.set(headGeometry, depths)
  return depths
}

export function maskGeometry(headGeometry: BufferGeometry): BufferGeometry {
  const geometry = ovalGeometry()
  const depths = faceDepths(headGeometry, geometry)
  const position = geometry.getAttribute('position')
  for (let index = 0; index < position.count; index += 1) {
    position.setZ(index, depths[index] ?? FALLBACK_DEPTH)
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()
  return geometry
}

export type FaceMask = {
  readonly mesh: Mesh
  readonly material: MeshStandardMaterial
  detach(): void
}

export function attachFaceMask(
  root: Object3D,
  rest: Object3D,
  headGeometry: BufferGeometry,
  texture: Texture,
): FaceMask | null {
  const head = root.getObjectByName('head')
  const restHead = rest.getObjectByName('head')
  if (!head || !restHead) {
    return null
  }
  rest.updateMatrixWorld(true)
  const headInRoot = rest.worldToLocal(restHead.getWorldPosition(new Vector3()))
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  const material = new MeshStandardMaterial({ map: texture, roughness: 1, metalness: 0 })
  const mesh = new Mesh(maskGeometry(headGeometry), material)
  mesh.name = 'face-mask'
  mesh.position.set(-headInRoot.x, MASK_CENTER_Y - headInRoot.y, -headInRoot.z)
  mesh.receiveShadow = true
  head.add(mesh)
  return {
    mesh,
    material,
    detach() {
      mesh.removeFromParent()
      mesh.geometry.dispose()
      material.dispose()
    },
  }
}
