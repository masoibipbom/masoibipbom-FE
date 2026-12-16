import { describe, expect, it } from 'vitest'
import { cellPattern } from './cell-pattern'

const SIZE = 64
const pattern = cellPattern(7, 5, SIZE)
const at = (column: number, row: number) => pattern[row * SIZE + column] ?? 0

describe('cellPattern', () => {
  it('cố định theo seed, có cả vùng tối lẫn đường sáng', () => {
    expect(cellPattern(7, 5, SIZE)).toEqual(pattern)
    expect(Math.min(...pattern)).toBe(0)
    expect(Math.max(...pattern)).toBeGreaterThan(220)
  })

  it('ghép liền khi lặp: hai mép lệch không hơn hai cột kề nhau ở giữa', () => {
    const step = (from: number, to: number) =>
      Math.max(...Array.from({ length: SIZE }, (_, row) => Math.abs(at(from, row) - at(to, row))))
    const inside = Math.max(
      ...Array.from({ length: SIZE - 1 }, (_, column) => step(column, column + 1)),
    )
    expect(step(SIZE - 1, 0)).toBeLessThanOrEqual(inside)
  })
})
