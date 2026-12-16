import { describe, expect, it } from 'vitest'
import { ivyLeaves } from './ivy'
import { VILLAGE_LAYOUT } from './village-plan'

const houses = VILLAGE_LAYOUT.filter(({ kind }) => kind === 'house')

describe('ivyLeaves', () => {
  it('cố định theo seed và nhà nào cũng có', () => {
    const leaves = ivyLeaves(houses)
    expect(ivyLeaves(houses)).toEqual(leaves)
    expect(leaves.length % houses.length).toBe(0)
    expect(leaves.length).toBeGreaterThan(houses.length * 30)
  })

  it('bám sát mặt tường, không che cửa ra vào', () => {
    for (const house of houses) {
      const cos = Math.cos(house.rotation)
      const sin = Math.sin(house.rotation)
      for (const leaf of ivyLeaves([house])) {
        const x = leaf.x - house.x
        const z = leaf.z - house.z
        const across = (x * cos - z * sin) / house.scale
        const front = (x * sin + z * cos) / house.scale
        const reach = Math.max(Math.abs(across), Math.abs(front))
        expect(reach).toBeGreaterThan(0.5)
        expect(reach).toBeLessThan(0.53)
        expect(leaf.y / house.scale).toBeLessThan(1)
        if (front > 0.505) {
          expect(Math.abs(across)).toBeGreaterThan(0.4)
        }
      }
    }
  })
})
