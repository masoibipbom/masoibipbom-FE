import { describe, expect, it } from 'vitest'
import { discussionState } from '../test/fixtures'
import { clockOffsetMs, remainingMs } from './clock'

const SERVER_TIME = '2026-12-14T13:00:00.000Z'
const DEADLINE = '2026-12-14T13:00:30.000Z'
const SERVER_MS = Date.parse(SERVER_TIME)

describe('clockOffsetMs', () => {
  it('là giờ server trừ giờ máy lúc nhận', () => {
    expect(clockOffsetMs(SERVER_TIME, SERVER_MS - 2000)).toBe(2000)
    expect(clockOffsetMs('hỏng', SERVER_MS)).toBe(0)
  })
})

describe('remainingMs', () => {
  it('đếm ngược theo giờ máy đã bù độ lệch', () => {
    const view = discussionState(SERVER_TIME, DEADLINE, false)
    const offset = 2000
    const localNow = SERVER_MS - offset + 10_000
    expect(remainingMs(view, offset, localNow)).toBe(20_000)
  })

  it('đứng yên ở deadline_at - server_time khi ván tạm dừng', () => {
    const view = discussionState(SERVER_TIME, DEADLINE, true)
    expect(remainingMs(view, 0, SERVER_MS + 99_000)).toBe(30_000)
  })

  it('không âm và trả null khi không có deadline', () => {
    const view = discussionState(SERVER_TIME, DEADLINE, false)
    expect(remainingMs(view, 0, SERVER_MS + 60_000)).toBe(0)
    const noDeadline = { ...view, phase: { ...view.phase, deadline_at: null } }
    expect(remainingMs(noDeadline, 0, SERVER_MS)).toBeNull()
  })
})
