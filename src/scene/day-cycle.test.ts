import { describe, expect, it } from 'vitest'
import {
  DAY_CYCLE_SECS,
  DAYLIGHT_TRANSITION_SECS,
  PERIOD_HOLD_SHARE,
  cycleBlend,
  isDaytime,
  stepDaylight,
} from './day-cycle'

describe('cycleBlend', () => {
  const period = DAY_CYCLE_SECS / 4

  it('bắt đầu ở buổi sáng, giữ nguyên trong phần đầu của buổi', () => {
    expect(cycleBlend(0)).toEqual({ from: 'morning', to: 'afternoon', t: 0 })
    expect(cycleBlend(period * PERIOD_HOLD_SHARE).t).toBe(0)
  })

  it('chuyển mượt sang buổi sau ở cuối mỗi buổi', () => {
    const middle = cycleBlend(period * (PERIOD_HOLD_SHARE + (1 - PERIOD_HOLD_SHARE) / 2))
    expect(middle.from).toBe('morning')
    expect(middle.t).toBeCloseTo(0.5)
    expect(cycleBlend(period - 0.001).t).toBeCloseTo(1, 2)
  })

  it('đi đủ sáng, chiều, tối, khuya rồi lặp lại sau 45 giây', () => {
    expect(cycleBlend(period).from).toBe('afternoon')
    expect(cycleBlend(period * 2).from).toBe('evening')
    expect(cycleBlend(period * 3)).toEqual({ from: 'late_night', to: 'morning', t: 0 })
    expect(cycleBlend(DAY_CYCLE_SECS)).toEqual(cycleBlend(0))
    expect(cycleBlend(DAY_CYCLE_SECS * 3 + period)).toEqual(cycleBlend(period))
  })
})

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
