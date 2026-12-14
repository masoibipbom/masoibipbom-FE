import { describe, expect, it } from 'vitest'
import {
  MIN_CIRCLE_RADIUS,
  SEAT_SPACING,
  cameraDistance,
  circleRadius,
  seatPlacements,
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
  it('is deterministic and keeps the clearing around the fire empty', () => {
    const props = villageProps(7, 8, 20)
    expect(villageProps(7, 8, 20)).toEqual(props)
    expect(props).toHaveLength(28)
    for (const prop of props) {
      expect(Math.hypot(prop.x, prop.z)).toBeGreaterThan(8)
    }
  })
})
