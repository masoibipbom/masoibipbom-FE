import { BoxGeometry, type BufferGeometry, Group, Object3D, Texture, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { describe, expect, it } from 'vitest'
import {
  FALLBACK_DEPTH,
  MASK_CENTER_Y,
  MASK_GAP,
  MASK_HEIGHT,
  MASK_WIDTH,
  attachFaceMask,
  maskGeometry,
  MASK_CORNER,
  plateGeometry,
} from './face-mask'

function box(
  width: number,
  height: number,
  front: number,
  centerX = 0,
  centerY = 0.51,
): BoxGeometry {
  const geometry = new BoxGeometry(width, height, 0.3)
  geometry.translate(centerX, centerY, front - 0.15)
  return geometry
}

function merged(...parts: BufferGeometry[]): BufferGeometry {
  const geometry = mergeGeometries(parts)
  if (geometry === null) {
    throw new Error('không gộp được geometry thử')
  }
  return geometry
}

function depthsOf(geometry: BufferGeometry): number[] {
  const position = geometry.getAttribute('position')
  return Array.from({ length: position.count }, (_, index) => position.getZ(index))
}

function depthAt(geometry: BufferGeometry, x: number, y: number): number {
  const position = geometry.getAttribute('position')
  let best = 0
  let bestDistance = Infinity
  for (let index = 0; index < position.count; index += 1) {
    const distance = Math.hypot(position.getX(index) - x, position.getY(index) - y)
    if (distance < bestDistance) {
      bestDistance = distance
      best = position.getZ(index)
    }
  }
  return best
}

describe('mặt nạ ảnh mặt', () => {
  it('là chữ nhật bo góc đúng kích thước, phủ đủ ảnh và quay mặt về phía trước', () => {
    const geometry = plateGeometry()
    geometry.computeBoundingBox()
    expect(geometry.boundingBox?.max.x).toBeCloseTo(MASK_WIDTH / 2)
    expect(geometry.boundingBox?.min.y).toBeCloseTo(-MASK_HEIGHT / 2)
    const position = geometry.getAttribute('position')
    const cornerX = MASK_WIDTH / 2 - MASK_CORNER
    const cornerY = MASK_HEIGHT / 2 - MASK_CORNER
    let flatTop = 0
    for (let index = 0; index < position.count; index += 1) {
      const x = Math.abs(position.getX(index))
      const y = Math.abs(position.getY(index))
      if (x > cornerX && y > cornerY) {
        expect(Math.hypot(x - cornerX, y - cornerY)).toBeLessThanOrEqual(MASK_CORNER + 1e-6)
      }
      if (Math.abs(y - MASK_HEIGHT / 2) < 1e-6) {
        flatTop += 1
      }
    }
    expect(flatTop).toBeGreaterThan(5)
    const uv = geometry.getAttribute('uv')
    const us = Array.from({ length: uv.count }, (_, index) => uv.getX(index))
    expect(Math.min(...us)).toBeCloseTo(0)
    expect(Math.max(...us)).toBeCloseTo(1)
    geometry.computeVertexNormals()
    const normal = geometry.getAttribute('normal')
    for (let index = 0; index < normal.count; index += 1) {
      expect(normal.getZ(index)).toBeCloseTo(1)
    }
  })

  it('nằm sát mặt da phẳng', () => {
    const depths = depthsOf(maskGeometry(box(0.45, 0.33, 0.158)))
    for (const depth of depths) {
      expect(depth).toBeCloseTo(0.158 + MASK_GAP)
    }
  })

  it('che mắt nhô nhẹ nhưng nằm sau tóc mái và râu', () => {
    const head = merged(
      box(0.45, 0.33, 0.158),
      box(0.03, 0.02, 0.17, -0.05, 0.47),
      box(0.45, 0.05, 0.208, 0, 0.6),
      box(0.1, 0.06, 0.227, 0, 0.37),
    )
    const geometry = maskGeometry(head)
    expect(Math.max(...depthsOf(geometry))).toBeCloseTo(0.17 + MASK_GAP)
    expect(depthAt(geometry, 0, 0.1)).toBeCloseTo(0.17 + MASK_GAP)
    expect(depthAt(geometry, 0, -0.1)).toBeCloseTo(0.17 + MASK_GAP)
  })

  it('uốn theo phần vát ở hai bên đầu', () => {
    const head = merged(box(0.16, 0.33, 0.158), box(0.45, 0.33, 0.13))
    const geometry = maskGeometry(head)
    expect(depthAt(geometry, 0, 0)).toBeCloseTo(0.158 + MASK_GAP)
    expect(depthAt(geometry, MASK_WIDTH / 2, 0)).toBeCloseTo(0.13 + MASK_GAP)
  })

  it('không chạm đầu thì dùng độ sâu mặc định', () => {
    const far = new BoxGeometry(0.1, 0.1, 0.1)
    far.translate(5, 5, 0)
    for (const depth of depthsOf(maskGeometry(far))) {
      expect(depth).toBeCloseTo(FALLBACK_DEPTH + MASK_GAP)
    }
  })

  it('gắn vào xương đầu đúng chỗ dù xương đang lệch tư thế, và gỡ ra sạch', () => {
    const root = new Group()
    const torso = new Object3D()
    torso.position.set(0, 0.17625, -0.02875)
    const head = new Object3D()
    head.name = 'head'
    head.position.set(0, 0.167, 0.0264)
    torso.add(head)
    root.add(torso)

    const rest = root.clone()
    head.position.y += 0.05
    head.rotation.x = 0.3

    const mask = attachFaceMask(root, rest, box(0.45, 0.33, 0.158), new Texture())
    expect(mask).not.toBeNull()
    expect(mask?.mesh.parent).toBe(head)
    head.position.y -= 0.05
    head.rotation.x = 0
    root.updateMatrixWorld(true)
    const world = mask?.mesh.getWorldPosition(new Vector3())
    expect(world?.x).toBeCloseTo(0)
    expect(world?.y).toBeCloseTo(MASK_CENTER_Y)
    expect(world?.z).toBeCloseTo(0)

    mask?.detach()
    expect(head.children).toHaveLength(0)
    expect(attachFaceMask(new Group(), rest, box(0.45, 0.33, 0.158), new Texture())).toBeNull()
  })
})
