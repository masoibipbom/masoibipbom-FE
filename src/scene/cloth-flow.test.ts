import { describe, expect, it } from 'vitest'
import { easeStride } from './cloth-flow'

describe('easeStride', () => {
  it('vạt áo bay dần khi đi và lắng dần khi đứng, không giật', () => {
    const stride = { value: 0 }
    easeStride(stride, true, 0.016)
    expect(stride.value).toBeGreaterThan(0)
    expect(stride.value).toBeLessThan(0.1)
    for (let frame = 0; frame < 200; frame += 1) {
      easeStride(stride, true, 0.016)
    }
    expect(stride.value).toBeCloseTo(1, 2)
    easeStride(stride, false, 30)
    expect(stride.value).toBe(0)
  })
})
