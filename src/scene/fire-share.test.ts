import { describe, expect, it } from 'vitest'
import { fireShare } from './fire-share'

describe('fireShare', () => {
  it('ban ngày lửa còn 30%, khuya cháy hết cỡ', () => {
    expect(fireShare(0)).toBeCloseTo(0.3)
    expect(fireShare(1)).toBeCloseTo(1)
    expect(fireShare(0.6)).toBeGreaterThan(fireShare(0.2))
  })
})
