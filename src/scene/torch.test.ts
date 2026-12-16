import { describe, expect, it } from 'vitest'
import { torchShare } from './torch'

describe('torchShare', () => {
  it('ban ngày không cầm đuốc, từ buổi tối cháy hết cỡ', () => {
    expect(torchShare(0)).toBe(0)
    expect(torchShare(0.6)).toBe(1)
    expect(torchShare(1)).toBe(1)
  })

  it('đuốc bùng lên dần lúc trời sập tối', () => {
    expect(torchShare(0.45)).toBeGreaterThan(0)
    expect(torchShare(0.45)).toBeLessThan(1)
  })
})
