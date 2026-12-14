import { describe, expect, it } from 'vitest'
import { discussionState } from '../test/fixtures'
import { clockOffsetMs, phaseClock, remainingMs } from './clock'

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

describe('phaseClock', () => {
  const CUTSCENE_UNTIL = '2026-12-14T13:00:10.000Z'
  const withCutscene = (paused: boolean) => {
    const view = discussionState(SERVER_TIME, '2026-12-14T13:00:40.000Z', paused)
    return { ...view, phase: { ...view.phase, cutscene_until: CUTSCENE_UNTIL } }
  }

  it('trong lúc chiếu cutscene thì đứng yên ở thời lượng pha', () => {
    expect(phaseClock(withCutscene(false), 0, SERVER_MS + 4000)).toEqual({
      remainingMs: 30_000,
      waitingCutscene: true,
    })
  })

  it('chiếu xong thì đếm ngược bình thường', () => {
    expect(phaseClock(withCutscene(false), 0, SERVER_MS + 15_000)).toEqual({
      remainingMs: 25_000,
      waitingCutscene: false,
    })
  })

  it('tạm dừng giữa lúc chiếu vẫn giữ thời lượng pha', () => {
    expect(phaseClock(withCutscene(true), 0, SERVER_MS + 99_000)).toEqual({
      remainingMs: 30_000,
      waitingCutscene: true,
    })
  })

  it('không có cutscene thì như remainingMs; không có deadline thì null', () => {
    const view = discussionState(SERVER_TIME, DEADLINE, false)
    expect(phaseClock(view, 0, SERVER_MS + 5000)).toEqual({
      remainingMs: 25_000,
      waitingCutscene: false,
    })
    expect(phaseClock({ ...view, phase: { ...view.phase, deadline_at: null } }, 0, 0)).toBeNull()
  })
})
