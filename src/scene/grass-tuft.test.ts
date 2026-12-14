import { describe, expect, it } from 'vitest'
import { TUFT_BLADES, bladeHeight, tuftPositions } from './grass-tuft'

describe('tuftPositions', () => {
  it('mỗi lá là một tam giác: hai đỉnh chân sát đất, ngọn cao và nghiêng ra ngoài', () => {
    const positions = tuftPositions()
    expect(positions).toHaveLength(TUFT_BLADES * 9)
    for (let blade = 0; blade < TUFT_BLADES; blade += 1) {
      const offset = blade * 9
      expect(positions[offset + 1]).toBe(0)
      expect(positions[offset + 4]).toBe(0)
      expect(positions[offset + 7]).toBeCloseTo(bladeHeight(blade))
      const tipRadius = Math.hypot(positions[offset + 6] ?? 0, positions[offset + 8] ?? 0)
      const baseRadius = Math.hypot(positions[offset] ?? 0, positions[offset + 2] ?? 0)
      expect(tipRadius).toBeGreaterThan(baseRadius)
    }
  })

  it('lá cao thấp khác nhau trong khoảng cố định', () => {
    const heights = Array.from({ length: TUFT_BLADES }, (_, index) => bladeHeight(index))
    expect(new Set(heights).size).toBeGreaterThan(3)
    heights.forEach((height) => {
      expect(height).toBeGreaterThanOrEqual(0.32)
      expect(height).toBeLessThanOrEqual(0.32 + 9 * 0.025 + 1e-9)
    })
  })
})
