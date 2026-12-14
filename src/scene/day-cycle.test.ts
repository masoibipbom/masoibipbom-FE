import { describe, expect, it } from 'vitest'
import { DAYLIGHT_TRANSITION_SECS, isDaytime, stepDaylight } from './day-cycle'

describe('isDaytime', () => {
  it('đêm ở phòng chờ, xem vai và ban đêm; ngày ở các pha còn lại', () => {
    expect(isDaytime(undefined)).toBe(false)
    expect(isDaytime('lobby')).toBe(false)
    expect(isDaytime('role_reveal')).toBe(false)
    expect(isDaytime('night')).toBe(false)
    expect(isDaytime('dawn')).toBe(true)
    expect(isDaytime('hunter_shot')).toBe(true)
    expect(isDaytime('discussion')).toBe(true)
    expect(isDaytime('vote')).toBe(true)
    expect(isDaytime('game_over')).toBe(true)
  })
})

describe('stepDaylight', () => {
  it('đi dần về đích trong thời gian chuyển và không vượt quá', () => {
    expect(stepDaylight(0, 1, DAYLIGHT_TRANSITION_SECS / 2)).toBeCloseTo(0.5)
    expect(stepDaylight(0.9, 1, DAYLIGHT_TRANSITION_SECS)).toBe(1)
    expect(stepDaylight(0.2, 0, DAYLIGHT_TRANSITION_SECS)).toBe(0)
  })
})
