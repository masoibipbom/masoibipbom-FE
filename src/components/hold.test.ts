import { describe, expect, it } from 'vitest'
import { holdProgress, holdSecondsLeft, isHoldKey } from './hold'

describe('nhấn giữ', () => {
  it('tiến độ từ 0 tới 1 theo thời gian giữ, không vượt giới hạn', () => {
    expect(holdProgress(0, 5000)).toBe(0)
    expect(holdProgress(2500, 5000)).toBe(0.5)
    expect(holdProgress(9000, 5000)).toBe(1)
    expect(holdProgress(-10, 5000)).toBe(0)
    expect(holdProgress(0, 0)).toBe(1)
  })

  it('số giây còn phải giữ làm tròn lên', () => {
    expect(holdSecondsLeft(0, 5000)).toBe(5)
    expect(holdSecondsLeft(4001, 5000)).toBe(1)
    expect(holdSecondsLeft(5000, 5000)).toBe(0)
  })

  it('giữ bằng bàn phím: phím cách hoặc Enter', () => {
    expect(isHoldKey(' ')).toBe(true)
    expect(isHoldKey('Enter')).toBe(true)
    expect(isHoldKey('a')).toBe(false)
  })
})
