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
import { FACE_ASPECT, FACE_CORNER } from './crop'

export const MASK_WIDTH = 0.3
export const MASK_HEIGHT = MASK_WIDTH / FACE_ASPECT
export const MASK_CORNER = MASK_WIDTH * FACE_CORNER
export const MASK_CENTER_Y = 0.35 + MASK_HEIGHT / 2
export const MASK_GAP = 0.006
export const FEATURE_RELIEF = 0.02
export const FALLBACK_DEPTH = 0.17
const MASK_RINGS = 12
const OUTLINE_POINTS = 72
const RAY_START = 2
const DEPTH_STEP = 1000

const depthCache = new WeakMap<BufferGeometry, Float32Array>()

type Point = readonly [number, number]

export function roundedOutline(
  halfWidth: number,
  halfHeight: number,
  corner: number,
  count: number,
): Point[] {
  const straightX = halfWidth - corner
  const straightY = halfHeight - corner
  const arc = (Math.PI / 2) * corner
  const pieces: { length: number; at(t: number): Point }[] = []
  let side: Point = [1, 1]
  for (let quarter = 0; quarter < 4; quarter += 1) {
    const [sx, sy] = side
    const next: Point = [-sy, sx]
    const cx = sx * straightX
    const cy = sy * straightY
    const start = (quarter * Math.PI) / 2
    const end = start + Math.PI / 2
    pieces.push({
      length: arc,
      at: (t) => [
        cx + corner * Math.cos(start + (end - start) * t),
        cy + corner * Math.sin(start + (end - start) * t),
      ],
    })
    const fromX = cx + corner * Math.cos(end)
    const fromY = cy + corner * Math.sin(end)
    const toX = next[0] * straightX + corner * Math.cos(end)
    const toY = next[1] * straightY + corner * Math.sin(end)
    side = next
    pieces.push({
      length: Math.hypot(toX - fromX, toY - fromY),
      at: (t) => [fromX + (toX - fromX) * t, fromY + (toY - fromY) * t],
    })
  }
  const total = pieces.reduce((sum, piece) => sum + piece.length, 0)
  const points: Point[] = []
  for (let index = 0; index < count; index += 1) {
    let distance = (index / count) * total
    for (const piece of pieces) {
      if (distance <= piece.length || piece === pieces[pieces.length - 1]) {
        points.push(piece.at(piece.length === 0 ? 0 : Math.min(1, distance / piece.length)))
        break
      }
      distance -= piece.length
    }
  }
  return points
}

export function plateGeometry(): BufferGeometry {
  const outline = roundedOutline(MASK_WIDTH / 2, MASK_HEIGHT / 2, MASK_CORNER, OUTLINE_POINTS)
  const positions = [0, 0, 0]
  const uvs = [0.5, 0.5]
  for (let ring = 1; ring <= MASK_RINGS; ring += 1) {
    const scale = ring / MASK_RINGS
    for (const [x, y] of outline) {
      positions.push(x * scale, y * scale, 0)
      uvs.push((x * scale) / MASK_WIDTH + 0.5, (y * scale) / MASK_HEIGHT + 0.5)
    }
  }
  const vertex = (ring: number, point: number) =>
    1 + (ring - 1) * OUTLINE_POINTS + (point % OUTLINE_POINTS)
  const indices: number[] = []
  for (let point = 0; point < OUTLINE_POINTS; point += 1) {
    indices.push(0, vertex(1, point), vertex(1, point + 1))
  }
  for (let ring = 1; ring < MASK_RINGS; ring += 1) {
    for (let point = 0; point < OUTLINE_POINTS; point += 1) {
      const inner = vertex(ring, point)
      const innerNext = vertex(ring, point + 1)
      const outer = vertex(ring + 1, point)
      const outerNext = vertex(ring + 1, point + 1)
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

export function faceDepths(headGeometry: BufferGeometry, plate: BufferGeometry): Float32Array {
  const cached = depthCache.get(headGeometry)
  if (cached !== undefined) {
    return cached
  }
  const position = plate.getAttribute('position')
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
  const geometry = plateGeometry()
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
