import { describe, expect, it } from 'vitest'
import { COBBLE_COLUMNS, COBBLE_ROWS, cobbles } from './cobblestone'

describe('cobbles', () => {
  const stones = cobbles(5)

  it('cố định theo seed và lấp đủ các ô', () => {
    expect(cobbles(5)).toEqual(stones)
    expect(stones).toHaveLength(COBBLE_COLUMNS * COBBLE_ROWS)
  })

  it('các viên cùng hàng không chồng nhau, viên cuối nối tiếp viên đầu khi lặp', () => {
    for (let row = 0; row < COBBLE_ROWS; row += 1) {
      const line = stones.slice(row * COBBLE_COLUMNS, (row + 1) * COBBLE_COLUMNS)
      line.forEach((stone, index) => {
        const next = line[index + 1]
        const nextX = next ? next.x : (line[0]?.x ?? 0) + 1
        expect(stone.x + stone.width).toBeLessThan(nextX)
      })
    }
  })

  it('không viên nào tràn ra ngoài theo chiều dọc, để mép trên và dưới khớp nhau', () => {
    for (const stone of stones) {
      expect(stone.y).toBeGreaterThan(0)
      expect(stone.y + stone.height).toBeLessThan(1)
    }
  })
})
