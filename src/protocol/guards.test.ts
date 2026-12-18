import { describe, expect, it } from 'vitest'
import { lobbyState } from '../test/fixtures'
import { isHttpErrorBody, parseServerMessage } from './guards'

describe('parseServerMessage', () => {
  it('nhận các message hợp lệ của server', () => {
    const texts = [
      JSON.stringify({ type: 'welcome', data: { protocol_version: 1, player_id: 'p' } }),
      JSON.stringify({ type: 'state', data: lobbyState(1) }),
      JSON.stringify({ type: 'cutscene', data: { id: 'night_falls' } }),
      JSON.stringify({ type: 'chat', data: { player_id: 'p', phrase: 'trust_me' } }),
      JSON.stringify({ type: 'film', data: { players: [], entries: [] } }),
      JSON.stringify({ type: 'ack', data: {} }),
      JSON.stringify({ type: 'ack', data: { req_id: 'c-1' } }),
      JSON.stringify({ type: 'error', data: { code: 'not_host', message: 'x' } }),
      JSON.stringify({ type: 'pong' }),
      JSON.stringify({ type: 'closing', data: { code: 4006, reason: 'left' } }),
    ]
    for (const text of texts) {
      expect(parseServerMessage(text)).not.toBeNull()
    }
  })

  it('bỏ qua JSON hỏng, type lạ hoặc thiếu data', () => {
    const texts = [
      '{',
      '[]',
      JSON.stringify({ type: 'fly_away', data: {} }),
      JSON.stringify({ type: 'chat', data: { phrase: 'trust_me' } }),
      JSON.stringify({ type: 'chat', data: { player_id: 'p', phrase: 'toString' } }),
      JSON.stringify({ type: 'film', data: { players: [] } }),
      JSON.stringify({ type: 'state' }),
      JSON.stringify({ type: 'state', data: { version: '1', server_time: 'x' } }),
      JSON.stringify({ type: 'error', data: { code: 'not_host' } }),
      JSON.stringify({ type: 'closing', data: { code: '4006', reason: 'left' } }),
      JSON.stringify({ data: {} }),
    ]
    for (const text of texts) {
      expect(parseServerMessage(text)).toBeNull()
    }
  })
})

describe('isHttpErrorBody', () => {
  it('chỉ nhận đúng dạng {"error":{"code","message"}}', () => {
    expect(isHttpErrorBody({ error: { code: 'not_found', message: 'x' } })).toBe(true)
    expect(isHttpErrorBody({ error: { code: 'not_found' } })).toBe(false)
    expect(isHttpErrorBody({ code: 'not_found', message: 'x' })).toBe(false)
    expect(isHttpErrorBody(null)).toBe(false)
  })
})
