import { describe, expect, it } from 'vitest'
import { nightShare } from './sky-state'

describe('nightShare', () => {
  it('hiện dần từ lúc chạng vạng tới khi trời tối, không bật tắt đột ngột', () => {
    expect(nightShare(0.2, 0.3, 0.9)).toBe(0)
    expect(nightShare(0.6, 0.3, 0.9)).toBeCloseTo(0.5)
    expect(nightShare(1, 0.3, 0.9)).toBe(1)
    let before = 0
    for (let nightness = 0; nightness <= 1; nightness += 0.01) {
      const now = nightShare(nightness, 0.3, 0.9)
      expect(now).toBeGreaterThanOrEqual(before)
      expect(now - before).toBeLessThan(0.05)
      before = now
    }
  })
})
