import { describe, expect, it } from 'vitest'
import { FOG_FAR } from './camera-path'
import { nearRiver } from './forest-layout'
import { mountainClarity, mountainMesh, mountains } from './mountains'

const range = mountains()

describe('mountains', () => {
  it('cố định theo seed và bao quanh cả bốn phía', () => {
    expect(mountains()).toEqual(range)
    const quarters = new Set(range.map(({ x, z }) => `${x > 0} ${z > 0}`))
    expect(quarters.size).toBe(4)
  })

  it('nằm ngoài làng và không chặn dòng sông', () => {
    for (const { x, z, radius } of range) {
      expect(Math.hypot(x, z) - radius).toBeGreaterThan(20)
      expect(nearRiver(x, z, 0)).toBe(false)
    }
  })
})

describe('mountainMesh', () => {
  it('chân núi trong suốt để chìm vào sương, phần trên hiện rõ', () => {
    const { positions, colors } = mountainMesh(range, {
      foot: [0, 0, 0],
      rock: [0.2, 0.2, 0.2],
      peak: [0.8, 0.8, 0.8],
    })
    expect(colors.length / 4).toBe(positions.length / 3)
    for (let vertex = 0; vertex < positions.length / 3; vertex += 1) {
      const opacity = colors[vertex * 4 + 3] ?? -1
      if (positions[vertex * 3 + 1] === 0) {
        expect(opacity).toBe(0)
      } else {
        expect(opacity).toBeGreaterThan(0)
      }
    }
  })
})

describe('mountainClarity', () => {
  it('núi rõ dần khi sương lùi ra xa', () => {
    expect(mountainClarity(FOG_FAR)).toBeLessThan(mountainClarity(FOG_FAR + 6))
    expect(mountainClarity(FOG_FAR + 100)).toBe(1)
  })
})
