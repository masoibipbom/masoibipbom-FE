import { describe, expect, it } from 'vitest'
import {
  CAMERA_GAP_HALF_ANGLE,
  MIN_CIRCLE_RADIUS,
  SEAT_SPACING,
  cameraDistance,
  circleRadius,
  seatPlacements,
  groundScatter,
  villageExtras,
  villageProps,
} from './layout'

describe('circleRadius', () => {
  it('never shrinks below the minimum and grows with the table', () => {
    expect(circleRadius(5)).toBe(MIN_CIRCLE_RADIUS)
    expect(circleRadius(15)).toBeGreaterThan(MIN_CIRCLE_RADIUS)
  })
})

describe('seatPlacements', () => {
  it('puts the first seat at the back, facing the fire', () => {
    const [first] = seatPlacements(6, 3)
    expect(first?.x).toBeCloseTo(0)
    expect(first?.z).toBeCloseTo(-3)
    expect(Math.sin(first?.facing ?? 1)).toBeCloseTo(0)
    expect(Math.cos(first?.facing ?? 0)).toBeCloseTo(1)
  })

  it('keeps neighbours at least the seat spacing apart for a full room', () => {
    const radius = circleRadius(15)
    const seats = seatPlacements(15, radius)
    for (let index = 0; index < seats.length; index += 1) {
      const a = seats[index]
      const b = seats[(index + 1) % seats.length]
      if (!a || !b) {
        throw new Error('thiếu chỗ ngồi')
      }
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThanOrEqual(SEAT_SPACING * 0.99)
    }
  })
})

describe('cameraDistance', () => {
  it('moves further back on a narrow portrait screen', () => {
    const portrait = cameraDistance(0.46, 50, 4, 3)
    const landscape = cameraDistance(1.8, 50, 4, 3)
    expect(portrait).toBeGreaterThan(landscape)
  })
})

describe('villageProps', () => {
  const counts = { houses: 8, trees: 20, rocks: 6, lanterns: 4 }

  it('is deterministic', () => {
    expect(villageProps(7, counts)).toEqual(villageProps(7, counts))
    expect(villageProps(7, counts)).toHaveLength(38)
  })

  it('leaves the side facing the camera open', () => {
    for (const prop of villageProps(7, counts)) {
      const fromCameraSide = Math.abs(Math.atan2(prop.z, prop.x) - Math.PI / 2)
      expect(fromCameraSide).toBeGreaterThan(CAMERA_GAP_HALF_ANGLE - 0.1)
    }
  })

  it('keeps the seats around a full fire clear', () => {
    const clearing = circleRadius(15) + 1.8 + 1
    for (const prop of villageProps(7, counts)) {
      expect(Math.hypot(prop.x, prop.z)).toBeGreaterThan(clearing)
    }
  })
})

describe('villageExtras', () => {
  it('có hàng rào, ghế, xe kéo và giếng, không lấn vòng ngồi và chừa phía camera', () => {
    const extras = villageExtras(8)
    expect(extras.filter((prop) => prop.kind === 'fence')).toHaveLength(6)
    expect(extras.filter((prop) => prop.kind === 'bench')).toHaveLength(2)
    expect(extras.filter((prop) => prop.kind === 'cart')).toHaveLength(1)
    expect(extras.filter((prop) => prop.kind === 'well')).toHaveLength(1)
    const clearing = circleRadius(15) + 1.8 + 1
    for (const prop of extras) {
      expect(Math.hypot(prop.x, prop.z)).toBeGreaterThan(clearing)
      const fromCameraSide = Math.abs(Math.atan2(prop.z, prop.x) - Math.PI / 2)
      expect(fromCameraSide).toBeGreaterThan(CAMERA_GAP_HALF_ANGLE - 0.1)
    }
  })
})

describe('groundScatter', () => {
  it('cố định theo seed, nằm trong vành khăn, rải cả phía camera vì vật thấp', () => {
    const items = groundScatter(3, 200, 6, 20)
    expect(items).toEqual(groundScatter(3, 200, 6, 20))
    expect(items).toHaveLength(200)
    for (const item of items) {
      const radius = Math.hypot(item.x, item.z)
      expect(radius).toBeGreaterThanOrEqual(6 - 1e-9)
      expect(radius).toBeLessThanOrEqual(20 + 1e-9)
    }
    expect(items.some((item) => item.z > 0 && Math.abs(item.x) < item.z)).toBe(true)
  })
})
