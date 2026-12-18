import { describe, expect, it } from 'vitest'
import { flowerPatches } from './flowers'
import { circleRadius } from './layout'

describe('flowerPatches', () => {
  it('cố định theo seed và không mọc trong vòng ngồi đủ 15 người', () => {
    const flowers = flowerPatches()
    expect(flowerPatches()).toEqual(flowers)
    for (const { x, z } of flowers) {
      expect(Math.hypot(x, z)).toBeGreaterThan(circleRadius(15) + 0.5)
    }
  })

  it('mật độ 2 giữ nguyên mọi bông cũ, thêm gấp đôi khóm và vẫn né vòng ngồi', () => {
    const base = flowerPatches()
    const dense = flowerPatches(2)
    expect(dense).toHaveLength(base.length * 2)
    expect(dense.slice(0, base.length)).toEqual(base)
    for (const { x, z } of dense) {
      expect(Math.hypot(x, z)).toBeGreaterThan(circleRadius(15) + 0.5)
    }
  })

  it('mật độ dưới 1 không bớt khóm', () => {
    expect(flowerPatches(0.5)).toEqual(flowerPatches())
  })
})
