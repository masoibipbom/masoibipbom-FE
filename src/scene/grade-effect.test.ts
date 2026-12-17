import { describe, expect, it } from 'vitest'
import { DAY_FADE_STRENGTH, FADE_STRENGTH, fadeFor } from './grade-effect'

describe('fadeFor', () => {
  it('ban đêm giữ mức nhạt màu cũ, ban ngày màu đậm hơn', () => {
    expect(fadeFor(1)).toBeCloseTo(FADE_STRENGTH)
    expect(fadeFor(0)).toBeCloseTo(DAY_FADE_STRENGTH)
    expect(DAY_FADE_STRENGTH).toBeLessThan(FADE_STRENGTH)
  })
})
