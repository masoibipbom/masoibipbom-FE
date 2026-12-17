import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoomStore } from '../store/room-store'
import { fakeSockets, serverSends } from '../test/fake-socket'
import { lobbyState } from '../test/fixtures'
import { createCredentialStore } from './credentials'
import type { HttpResult, RoomsApi } from './http'
import { connectRoom, forgetsCredentials } from './room-session'

function memoryCredentials() {
  const data = new Map<string, string>()
  return createCredentialStore({
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  })
}

function apiWithRoom(result: HttpResult<never> | 'exists'): RoomsApi {
  const failure: HttpResult<never> = { ok: false, failure: { kind: 'network' } }
  return {
    createRoom: async () => failure,
    joinRoom: async () => failure,
    getRoom: async () =>
      result === 'exists'
        ? { ok: true, data: { code: '012345', status: 'lobby', player_count: 1, max_players: 15 } }
        : result,
    uploadFace: async () => failure,
    deleteFace: async () => failure,
    getFace: async () => failure,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('forgetsCredentials', () => {
  it('chỉ giữ token khi đang mở ở thiết bị khác hoặc cần tải lại trang', () => {
    expect(forgetsCredentials('auth_failed')).toBe(true)
    expect(forgetsCredentials('kicked')).toBe(true)
    expect(forgetsCredentials('room_closed')).toBe(true)
    expect(forgetsCredentials('left')).toBe(true)
    expect(forgetsCredentials('room_gone')).toBe(true)
    expect(forgetsCredentials('session_replaced')).toBe(false)
    expect(forgetsCredentials('reload_required')).toBe(false)
  })
})

describe('connectRoom', () => {
  it('đổ message vào store và xóa token khi bị kick', () => {
    const sockets = fakeSockets()
    const store = createRoomStore()
    const credentialStore = memoryCredentials()
    const credentials = { playerId: 'p1', token: 't1' }
    credentialStore.save('012345', credentials)
    connectRoom({
      endpoints: { httpBase: 'http://h', wsBase: 'ws://h' },
      code: '012345',
      credentials,
      api: apiWithRoom('exists'),
      store,
      credentialStore,
      socketFactory: sockets.factory,
    })
    const socket = sockets.latest()
    expect(socket.url).toBe('ws://h/api/v1/rooms/012345/ws')
    socket.handlers.onOpen()
    serverSends(socket, { type: 'welcome', data: { protocol_version: 1, player_id: 'p1' } })
    serverSends(socket, { type: 'state', data: lobbyState(4) })
    expect(store.getState()).toMatchObject({ status: 'open', playerId: 'p1' })
    expect(store.getState().view?.version).toBe(4)

    socket.handlers.onClose(4002)
    expect(store.getState()).toMatchObject({ status: 'closed', end: 'kicked' })
    expect(credentialStore.load('012345')).toBeNull()
  })

  it('phòng trả 404 khi kết nối lại thì kết thúc với room_gone', async () => {
    const sockets = fakeSockets()
    const store = createRoomStore()
    connectRoom({
      endpoints: { httpBase: 'http://h', wsBase: 'ws://h' },
      code: '012345',
      credentials: { playerId: 'p1', token: 't1' },
      api: apiWithRoom({
        ok: false,
        failure: {
          kind: 'server',
          status: 404,
          code: 'not_found',
          message: 'không tìm thấy phòng',
        },
      }),
      store,
      credentialStore: memoryCredentials(),
      socketFactory: sockets.factory,
    })
    sockets.latest().handlers.onClose(1006)
    await vi.advanceTimersByTimeAsync(0)
    expect(store.getState().end).toBe('room_gone')
  })
})
