import { describe, expect, it } from 'vitest'
import { villageProps } from './layout'
import { lampSpots, windowSpots } from './village-lights'

const props = villageProps(20261214, { houses: 8, trees: 5, rocks: 2, lanterns: 4 })

describe('windowSpots', () => {
  it('mỗi nhà có hai cửa sổ ở mặt trước, gần đống lửa hơn tâm nhà', () => {
    const houses = props.filter((prop) => prop.kind === 'house')
    const spots = windowSpots(props)
    expect(spots).toHaveLength(houses.length * 2)
    houses.forEach((house, index) => {
      const pair = spots.slice(index * 2, index * 2 + 2)
      for (const spot of pair) {
        expect(Math.hypot(spot.x, spot.z)).toBeLessThan(Math.hypot(house.x, house.z))
        expect(spot.rotation).toBe(house.rotation)
      }
      const [left, right] = pair
      expect(Math.hypot(left?.x ?? 0, left?.z ?? 0)).toBeCloseTo(
        Math.hypot(right?.x ?? 0, right?.z ?? 0),
      )
    })
  })
})

describe('lampSpots', () => {
  it('mỗi đèn lồng có một bóng sáng ngay trên cột', () => {
    const lamps = props.filter((prop) => prop.kind === 'lantern')
    const spots = lampSpots(props)
    expect(spots.map(({ x, z }) => ({ x, z }))).toEqual(lamps.map(({ x, z }) => ({ x, z })))
    expect(spots.every((spot) => spot.y > 1.5)).toBe(true)
  })
})
