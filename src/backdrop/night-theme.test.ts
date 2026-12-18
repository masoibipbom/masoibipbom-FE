import { describe, expect, it } from 'vitest'
import { createNightTheme } from './night-theme'

describe('createNightTheme', () => {
  it('giữ nền đêm tới khi nơi cuối cùng nhả ra, dù nhả theo thứ tự nào', () => {
    const states: boolean[] = []
    const theme = createNightTheme((on) => states.push(on))
    const backdrop = theme.claim()
    const loading = theme.claim()
    backdrop()
    expect(states.at(-1)).toBe(true)
    loading()
    expect(states.at(-1)).toBe(false)
  })

  it('nhả hai lần không làm hỏng bộ đếm', () => {
    const states: boolean[] = []
    const theme = createNightTheme((on) => states.push(on))
    const first = theme.claim()
    const second = theme.claim()
    first()
    first()
    expect(states.at(-1)).toBe(true)
    second()
    expect(states.at(-1)).toBe(false)
  })
})
