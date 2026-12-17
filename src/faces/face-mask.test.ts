import { BoxGeometry, Group, Object3D, Texture, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import {
  FALLBACK_DEPTH,
  MASK_CENTER_Y,
  MASK_GAP,
  MASK_HEIGHT,
  MASK_WIDTH,
  attachFaceMask,
  maskGeometry,
  probeDepth,
} from './face-mask'

function headBox(front: number): BoxGeometry {
  const box = new BoxGeometry(0.45, 0.33, 0.3)
  box.translate(0, 0.51, front - 0.15)
  return box
}

describe('mặt nạ ảnh mặt', () => {
  it('đặt mặt nạ ngay trước mặt trước của đầu', () => {
    expect(probeDepth(headBox(0.158))).toBeCloseTo(0.158 + MASK_GAP + 0.9 * (MASK_WIDTH / 2) ** 2)
  })

  it('không chạm đầu thì dùng độ sâu mặc định', () => {
    const far = new BoxGeometry(0.1, 0.1, 0.1)
    far.translate(5, 5, 0)
    expect(probeDepth(far)).toBe(FALLBACK_DEPTH)
  })

  it('hình oval đúng kích thước và cong ra sau ở hai bên', () => {
    const geometry = maskGeometry()
    geometry.computeBoundingBox()
    const box = geometry.boundingBox
    expect(box?.max.x).toBeCloseTo(MASK_WIDTH / 2)
    expect(box?.max.y).toBeCloseTo(MASK_HEIGHT / 2)
    expect(box?.max.z).toBeCloseTo(0)
    expect(box?.min.z).toBeLessThan(0)
  })

  it('gắn vào xương đầu và gỡ ra sạch', () => {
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

    const mask = attachFaceMask(root, rest, headBox(0.158), new Texture())
    expect(mask).not.toBeNull()
    expect(mask?.mesh.parent).toBe(head)
    head.position.y -= 0.05
    head.rotation.x = 0
    root.updateMatrixWorld(true)
    const world = mask?.mesh.getWorldPosition(new Vector3())
    expect(world?.x).toBeCloseTo(0)
    expect(world?.y).toBeCloseTo(MASK_CENTER_Y)
    expect(world?.z).toBeGreaterThan(0.158)

    mask?.detach()
    expect(head.children).toHaveLength(0)
    expect(attachFaceMask(new Group(), rest, headBox(0.158), new Texture())).toBeNull()
  })
})
