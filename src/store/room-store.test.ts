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

  it('phim tới cùng video kết thì tự chiếu; tới lúc kết nối lại thì không; về phòng chờ thì bỏ', () => {
    const film = { players: [], entries: [], secret_mode: null }
    const gameOver = (version: number) => {
      const state = lobbyState(version)
      return { ...state, room: { ...state.room, status: 'game_over' as const } }
    }
    const store = createRoomStore()
    store.getState().receive({ type: 'cutscene', data: { id: 'win_village' } }, 0)
    store.getState().receive({ type: 'film', data: film }, 0)
    store.getState().receive({ type: 'state', data: gameOver(2) }, 0)
    expect(store.getState().film).toEqual({ view: film, autoplay: true })

    store.getState().receive({ type: 'state', data: lobbyState(3) }, 0)
    expect(store.getState().film).toBeNull()

    store.getState().reset()
    store.getState().receive({ type: 'state', data: gameOver(4) }, 0)
    store.getState().receive({ type: 'film', data: film }, 0)
    expect(store.getState().film?.autoplay).toBe(false)
  })

  it('giữ câu chat mới nhất của từng người và chỉ xóa đúng câu đã hết giờ', () => {
    const store = createRoomStore()
    store.getState().receive({ type: 'chat', data: { player_id: 'p1', phrase: 'crying' } }, 0)
    store.getState().receive({ type: 'chat', data: { player_id: 'p2', phrase: 'liar' } }, 0)
    store.getState().receive({ type: 'chat', data: { player_id: 'p1', phrase: 'crying' } }, 0)
    expect(store.getState().chats).toEqual({
      p1: { phrase: 'crying', seq: 3 },
      p2: { phrase: 'liar', seq: 2 },
    })
    store.getState().expireChat('p1', 1)
    expect(store.getState().chats.p1).toEqual({ phrase: 'crying', seq: 3 })
    store.getState().expireChat('p1', 3)
    expect(store.getState().chats.p1).toBeUndefined()
    expect(store.getState().chats.p2).toEqual({ phrase: 'liar', seq: 2 })
    store.getState().reset()
    expect(store.getState().chats).toEqual({})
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
