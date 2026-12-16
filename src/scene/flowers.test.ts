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
})
