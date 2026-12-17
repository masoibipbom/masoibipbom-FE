import { describe, expect, it } from 'vitest'
import {
  DAY_CYCLE_SECS,
  DAYLIGHT_TRANSITION_SECS,
  cycleBlend,
  isDaytime,
  skyArc,
  stepDaylight,
} from './day-cycle'

describe('cycleBlend', () => {
  const quarter = DAY_CYCLE_SECS / 4

  it('một ngày dài 60 giây, bắt đầu từ sáng rồi lặp lại', () => {
    expect(DAY_CYCLE_SECS).toBe(60)
    expect(cycleBlend(0)).toEqual({ from: 'morning', to: 'afternoon', t: 0 })
    expect(cycleBlend(quarter).from).toBe('afternoon')
    expect(cycleBlend(quarter * 2).from).toBe('evening')
    expect(cycleBlend(quarter * 3)).toEqual({ from: 'late_night', to: 'morning', t: 0 })
    expect(cycleBlend(DAY_CYCLE_SECS)).toEqual(cycleBlend(0))
    expect(cycleBlend(DAY_CYCLE_SECS * 3 + quarter)).toEqual(cycleBlend(quarter))
  })

  it('trôi đều, không có lúc nào đứng yên', () => {
    for (let second = 0; second < quarter; second += 1) {
      expect(cycleBlend(second).t).toBeCloseTo(second / quarter)
    }
  })
})

describe('skyArc', () => {
  it('mặt trời đi từ phải sang trái, cao nhất ở giữa ngày', () => {
    expect(skyArc(0).x).toBeGreaterThan(0)
    expect(skyArc(DAY_CYCLE_SECS / 4).x).toBeLessThan(0)
    expect(skyArc(DAY_CYCLE_SECS / 8).y).toBeGreaterThan(skyArc(0).y)
  })

  it('đổi giữa mặt trời và mặt trăng đúng lúc đèn đã tắt nên bóng không nhảy', () => {
    for (let time = 0; time < DAY_CYCLE_SECS; time += 0.05) {
      const now = skyArc(time)
      const next = skyArc(time + 0.05)
      expect(now.y).toBeGreaterThanOrEqual(0)
      expect(Math.abs(next.strength - now.strength)).toBeLessThan(0.05)
      if (Math.abs(next.x - now.x) > 1) {
        expect(now.strength).toBeLessThan(0.01)
        expect(next.strength).toBeLessThan(0.01)
      }
    }
  })
})

describe('isDaytime', () => {
  it('đêm ở phòng chờ, xem vai và ban đêm; ngày ở các pha còn lại', () => {
    expect(isDaytime(undefined)).toBe(false)
    expect(isDaytime('lobby')).toBe(false)
    expect(isDaytime('role_reveal')).toBe(false)
    expect(isDaytime('night')).toBe(false)
    expect(isDaytime('dawn')).toBe(true)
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
