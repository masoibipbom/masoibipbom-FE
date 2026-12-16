import { describe, expect, it } from 'vitest'
import { blow, windClock } from './wind'

describe('blow', () => {
  it('trôi theo thời gian nhưng không nhảy cóc sau khi app bị treo', () => {
    const start = windClock.value
    blow(0.02)
    expect(windClock.value - start).toBeCloseTo(0.02)
    blow(30)
    expect(windClock.value - start).toBeCloseTo(0.12)
  })
})
