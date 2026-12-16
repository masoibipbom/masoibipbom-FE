import { describe, expect, it } from 'vitest'
import { circleRadius, groundScatter } from './layout'
import { CLEARING_RADIUS, fallenLeaves, mossClumps, mossiness } from './soil-cover'

describe('mossiness', () => {
  it('chỗ ngồi quanh lửa đủ 15 người vẫn là đất trống', () => {
    expect(CLEARING_RADIUS).toBeGreaterThan(circleRadius(15) + 0.5)
    for (const { x, z } of groundScatter(3, 200, 0, CLEARING_RADIUS)) {
      expect(mossiness(x, z)).toBe(0)
    }
  })

  it('ngoài xa có chỗ rêu dày, có chỗ đất trống', () => {
    const levels = groundScatter(4, 400, 7, 20).map(({ x, z }) => mossiness(x, z))
    expect(levels.filter((level) => level > 0.8).length).toBeGreaterThan(20)
    expect(levels.filter((level) => level === 0).length).toBeGreaterThan(40)
  })
})

describe('mossClumps', () => {
  it('chỉ mọc trên mảng rêu, cố định theo seed', () => {
    const clumps = mossClumps()
    expect(mossClumps()).toEqual(clumps)
    expect(clumps.length).toBeGreaterThan(100)
    for (const { x, z } of clumps) {
      expect(mossiness(x, z)).toBeGreaterThan(0.5)
    }
  })
})

describe('fallenLeaves', () => {
  it('không rơi vào vòng ngồi', () => {
    for (const { x, z } of fallenLeaves()) {
      expect(Math.hypot(x, z)).toBeGreaterThan(circleRadius(15) + 0.5)
    }
  })
})
