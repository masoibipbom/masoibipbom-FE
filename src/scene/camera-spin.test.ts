import { describe, expect, it } from 'vitest'
import { coast, isHorizontalSwipe, SPIN_DAMPING, SPIN_START_PX, spinPerPixel } from './camera-spin'

describe('isHorizontalSwipe', () => {
  it('chỉ nhận vuốt ngang đủ xa', () => {
    expect(isHorizontalSwipe(SPIN_START_PX, 2)).toBe(true)
    expect(isHorizontalSwipe(-SPIN_START_PX - 4, 3)).toBe(true)
    expect(isHorizontalSwipe(SPIN_START_PX - 1, 0)).toBe(false)
    expect(isHorizontalSwipe(10, 20)).toBe(false)
  })
})

describe('spinPerPixel', () => {
  it('vuốt hết bề ngang màn hình thì xoay nửa vòng', () => {
    expect(spinPerPixel(390) * 390).toBeCloseTo(Math.PI)
  })
})

describe('coast', () => {
  it('trôi theo đà rồi chậm dần', () => {
    const first = coast(0, 2, 0.1)
    expect(first.angle).toBeGreaterThan(0)
    expect(first.velocity).toBeLessThan(2)
    expect(first.velocity).toBeGreaterThan(0)
  })

  it('tổng quãng trôi không vượt quá vận tốc chia hệ số hãm', () => {
    let state = { angle: 0, velocity: 3 }
    for (let frame = 0; frame < 600; frame += 1) {
      state = coast(state.angle, state.velocity, 1 / 60)
    }
    expect(state.velocity).toBe(0)
    expect(state.angle).toBeLessThanOrEqual(3 / SPIN_DAMPING + 1e-9)
    expect(state.angle).toBeGreaterThan(0.8)
  })

  it('đứng yên thì không trôi', () => {
    expect(coast(1, 0, 0.5)).toEqual({ angle: 1, velocity: 0 })
  })
})
