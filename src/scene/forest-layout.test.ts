import { describe, expect, it } from 'vitest'
import {
  BRIDGE_X,
  forestProps,
  LOW_PROP_MIN_RADIUS,
  nearRiver,
  RIVER_HALF_WIDTH,
  riverCenterZ,
} from './forest-layout'
import { CAMERA_GAP_HALF_ANGLE } from './layout'

const props = forestProps(20261215, [])
const tall = props.filter((prop) => prop.castShadow)
const angleFromCamera = (x: number, z: number) => Math.abs(Math.atan2(x, z))

describe('forestProps', () => {
  it('cố định theo seed', () => {
    expect(forestProps(20261215, [])).toEqual(props)
  })

  it('cầu nằm giữa dòng sông và bắc ngang qua', () => {
    const bridge = props.find((prop) => prop.model === 'bridge')
    expect(bridge?.x).toBe(BRIDGE_X)
    expect(bridge?.z).toBeCloseTo(riverCenterZ(BRIDGE_X))
    expect(bridge?.rotation).toBeCloseTo(Math.PI / 2)
  })

  it('cây thông không mọc trên sông', () => {
    const pines = props.filter((prop) => prop.model === 'tree' || prop.model === 'tree-high')
    expect(pines.length).toBeGreaterThan(0)
    for (const pine of pines) {
      expect(nearRiver(pine.x, pine.z, 0)).toBe(false)
    }
  })

  it('vật cao không chắn hướng camera và không lấn vòng ngồi', () => {
    for (const prop of tall.filter((item) => item.model !== 'bridge')) {
      const radius = Math.hypot(prop.x, prop.z)
      expect(radius).toBeGreaterThan(9)
      if (radius < 13) {
        expect(angleFromCamera(prop.x, prop.z)).toBeGreaterThanOrEqual(CAMERA_GAP_HALF_ANGLE - 0.01)
      }
    }
  })

  it('vật thấp ở ngoài vòng ngồi và không nằm trên sông', () => {
    for (const prop of props.filter((item) => !item.castShadow)) {
      expect(Math.hypot(prop.x, prop.z)).toBeGreaterThanOrEqual(LOW_PROP_MIN_RADIUS - 1e-9)
      expect(Math.abs(prop.z - riverCenterZ(prop.x))).toBeGreaterThan(RIVER_HALF_WIDTH)
    }
  })

  it('cây thông tránh chỗ đã có vật', () => {
    const occupied = props
      .filter((prop) => prop.model === 'tree' || prop.model === 'tree-high')
      .map(({ x, z }) => ({ x, z }))
    const again = forestProps(20261215, occupied)
    for (const pine of again.filter(
      (prop) => prop.model === 'tree' || prop.model === 'tree-high',
    )) {
      for (const point of occupied) {
        expect(Math.hypot(pine.x - point.x, pine.z - point.z)).toBeGreaterThanOrEqual(2.2)
      }
    }
  })
})

describe('nearRiver', () => {
  it('nhận ra điểm giữa dòng và điểm xa bờ', () => {
    expect(nearRiver(0, riverCenterZ(0), 0)).toBe(true)
    expect(nearRiver(0, 0, 0)).toBe(false)
  })
})
