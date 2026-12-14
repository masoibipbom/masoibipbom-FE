import { describe, expect, it } from 'vitest'
import { endForCloseCode, reconnectDelayMs } from './constants'

describe('endForCloseCode', () => {
  it('ánh xạ đúng các mã đóng 4001–4006 của giao thức', () => {
    expect(endForCloseCode(4001)).toBe('auth_failed')
    expect(endForCloseCode(4002)).toBe('kicked')
    expect(endForCloseCode(4003)).toBe('session_replaced')
    expect(endForCloseCode(4004)).toBe('room_closed')
    expect(endForCloseCode(4005)).toBe('reload_required')
    expect(endForCloseCode(4006)).toBe('left')
  })

  it('các mã khác thì kết nối lại', () => {
    for (const code of [1000, 1006, 1013, 4000, 4007]) {
      expect(endForCloseCode(code)).toBeNull()
    }
  })
})

describe('reconnectDelayMs', () => {
  it('tăng gấp đôi từ 1 giây và dừng ở 15 giây', () => {
    expect([0, 1, 2, 3, 4, 5, 10].map(reconnectDelayMs)).toEqual([
      1000, 2000, 4000, 8000, 15000, 15000, 15000,
    ])
  })
})
