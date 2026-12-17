import { describe, expect, it } from 'vitest'
import { BUBBLE_MAX_SHIFT, unshiftedBox } from './chat-bubbles'
import { spreadLabels } from './label-spread'

describe('unshiftedBox', () => {
  it('trừ phần đã dịch để đo lại từ vị trí gốc', () => {
    expect(unshiftedBox({ left: 100, top: 50, width: 80, height: 30 }, { x: 10, y: -20 })).toEqual({
      x: 130,
      y: 85,
      width: 80,
      height: 30,
    })
  })
})

describe('né bong bóng', () => {
  it('hai bong bóng trùng chỗ được tách theo chiều dọc, không quá giới hạn', () => {
    const box = { x: 195, y: 300, width: 140, height: 34 }
    const [a, b] = spreadLabels([box, box], BUBBLE_MAX_SHIFT)
    expect(a && b && Math.abs(b.y - a.y)).toBeGreaterThanOrEqual(34)
    for (const shift of [a, b]) {
      expect(Math.abs(shift?.y ?? 0)).toBeLessThanOrEqual(BUBBLE_MAX_SHIFT)
      expect(shift?.x).toBe(0)
    }
  })
})
