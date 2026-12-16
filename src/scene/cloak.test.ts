import { describe, expect, it } from 'vitest'
import { CLOAK_SEGMENTS, cloakSurface } from './cloak'

describe('cloakSurface', () => {
  const { positions, index } = cloakSurface()
  const columns = CLOAK_SEGMENTS + 1
  const rows = positions.length / 3 / columns
  const opening = (row: number) => {
    const first = row * columns * 3
    const last = (row * columns + CLOAK_SEGMENTS) * 3
    return Math.abs((positions[first] ?? 0) - (positions[last] ?? 0))
  }

  it('hở ở phần mặt và khép kín ở đỉnh mũ', () => {
    const widest = Math.max(...Array.from({ length: rows }, (_, row) => opening(row)))
    expect(widest).toBeGreaterThan(0.25)
    expect(opening(rows - 1)).toBeCloseTo(0)
    expect(opening(rows - 2)).toBeCloseTo(0)
  })

  it('mọi chỉ số đều trỏ tới đỉnh có thật', () => {
    expect(index.length % 3).toBe(0)
    expect(Math.max(...index)).toBe(positions.length / 3 - 1)
    expect(Math.min(...index)).toBe(0)
  })
})
