import { describe, expect, it } from 'vitest'
import { lobbyState } from '../test/fixtures'
import { createRoomStore } from './room-store'

const RECEIVED_AT = Date.parse('2026-12-14T13:00:00.000Z') - 1500

describe('room store', () => {
  it('nhận state mới, bỏ state cũ hơn và tính độ lệch đồng hồ', () => {
    const store = createRoomStore()
    store.getState().receive({ type: 'state', data: lobbyState(5) }, RECEIVED_AT)
    expect(store.getState().view?.version).toBe(5)
    expect(store.getState().clockOffsetMs).toBe(1500)

    store.getState().receive({ type: 'state', data: lobbyState(4) }, RECEIVED_AT)
    expect(store.getState().view?.version).toBe(5)

    store.getState().receive({ type: 'state', data: lobbyState(5) }, RECEIVED_AT)
    store.getState().receive({ type: 'state', data: lobbyState(6) }, RECEIVED_AT)
    expect(store.getState().view?.version).toBe(6)
  })

  it('xếp hàng cutscene theo thứ tự nhận và lấy ra lần lượt', () => {
    const store = createRoomStore()
    store.getState().receive({ type: 'cutscene', data: { id: 'lynch' } }, 0)
    store.getState().receive({ type: 'cutscene', data: { id: 'lover_died' } }, 0)
    store.getState().receive({ type: 'cutscene', data: { id: 'win_village' } }, 0)
    expect(store.getState().cutscenes).toEqual(['lynch', 'lover_died', 'win_village'])
    store.getState().shiftCutscene()
    expect(store.getState().cutscenes).toEqual(['lover_died', 'win_village'])
    expect(store.getState().cutsceneSeq).toBe(1)
  })

  it('đếm lượt phát để hai cutscene trùng tên liên tiếp vẫn là hai lượt; hàng rỗng thì không đổi', () => {
    const store = createRoomStore()
    store.getState().shiftCutscene()
    expect(store.getState().cutsceneSeq).toBe(0)
    store.getState().receive({ type: 'cutscene', data: { id: 'lover_died' } }, 0)
    store.getState().receive({ type: 'cutscene', data: { id: 'lover_died' } }, 0)
    store.getState().shiftCutscene()
    expect(store.getState().cutscenes).toEqual(['lover_died'])
    expect(store.getState().cutsceneSeq).toBe(1)
  })

  it('ghi lại người chơi, lỗi không gắn lệnh và trạng thái kết nối; reset về ban đầu', () => {
    const store = createRoomStore()
    store.getState().receive({ type: 'welcome', data: { protocol_version: 1, player_id: 'p1' } }, 0)
    store
      .getState()
      .receive({ type: 'error', data: { code: 'rate_limited', message: 'chậm lại' } }, 0)
    store.getState().setStatus('open')
    store.getState().setEnd('kicked')
    expect(store.getState()).toMatchObject({
      playerId: 'p1',
      lastError: { code: 'rate_limited', message: 'chậm lại' },
      status: 'open',
      end: 'kicked',
    })
    store.getState().clearError()
    expect(store.getState().lastError).toBeNull()
    store.getState().reset()
    expect(store.getState()).toMatchObject({
      status: 'idle',
      end: null,
      playerId: null,
      view: null,
    })
  })
})
