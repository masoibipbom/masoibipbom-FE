import { describe, expect, it } from 'vitest'
import { commandErrorText, endNoticeText, httpFailureText } from './messages'

describe('httpFailureText', () => {
  it('maps server codes, not the raw server message', () => {
    const text = httpFailureText({
      kind: 'server',
      status: 409,
      code: 'nickname_taken',
      message: 'nickname đã tồn tại trong phòng',
    })
    expect(text).toBe('Tên này đã có người dùng trong phòng.')
  })

  it('explains network failures and odd responses', () => {
    expect(httpFailureText({ kind: 'network' })).toMatch(/mạng/)
    expect(httpFailureText({ kind: 'unexpected', status: 502 })).toMatch(/502/)
  })
})

describe('commandErrorText', () => {
  it('covers client side failures', () => {
    expect(commandErrorText('timeout')).toMatch(/không trả lời kịp/)
    expect(commandErrorText('disconnected')).toMatch(/mất kết nối/)
  })
})

describe('endNoticeText', () => {
  it('offers the action the protocol asks for', () => {
    expect(endNoticeText('auth_failed').action).toBe('rejoin')
    expect(endNoticeText('session_replaced').action).toBe('reconnect')
    expect(endNoticeText('reload_required').action).toBe('reload')
    expect(endNoticeText('kicked').action).toBe('home')
    expect(endNoticeText('room_gone').action).toBe('home')
  })
})
