import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ServerMessage } from '../protocol/generated/ServerMessage'
import { fakeSockets, serverSends } from '../test/fake-socket'
import { lobbyState } from '../test/fixtures'
import { type ConnectionStatus, createRoomConnection } from './connection'

function setup(roomExists: () => Promise<boolean | null> = async () => true) {
  const sockets = fakeSockets()
  const statuses: ConnectionStatus[] = []
  const ends: string[] = []
  const messages: ServerMessage[] = []
  const connection = createRoomConnection({
    url: 'ws://h/api/v1/rooms/012345/ws',
    token: 'secret-token',
    socketFactory: sockets.factory,
    onMessage: (message) => messages.push(message),
    onStatus: (status) => statuses.push(status),
    onEnd: (end) => ends.push(end),
    roomExists,
    now: () => 0,
    requestTimeoutMs: 5000,
  })
  return { sockets, statuses, ends, messages, connection }
}

function welcome(socket: Parameters<typeof serverSends>[0]) {
  serverSends(socket, { type: 'welcome', data: { protocol_version: 1, player_id: 'p1' } })
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('room connection', () => {
  it('gửi auth khi mở, chuyển open khi nhận welcome và ping mỗi 25 giây', () => {
    const { sockets, statuses, connection, messages } = setup()
    connection.start()
    const socket = sockets.latest()
    expect(socket.url).toBe('ws://h/api/v1/rooms/012345/ws')
    socket.handlers.onOpen()
    expect(socket.sent).toEqual([
      { type: 'auth', data: { token: 'secret-token', protocol_version: 1 } },
    ])
    welcome(socket)
    expect(statuses).toEqual(['connecting', 'open'])
    expect(messages.map((message) => message.type)).toEqual(['welcome'])

    vi.advanceTimersByTime(25_000)
    vi.advanceTimersByTime(25_000)
    expect(socket.sent.slice(1)).toEqual([{ type: 'ping' }, { type: 'ping' }])
  })

  it('chuyển state, cutscene và lỗi không gắn lệnh; bỏ qua pong và message hỏng', () => {
    const { sockets, connection, messages } = setup()
    connection.start()
    const socket = sockets.latest()
    socket.handlers.onOpen()
    welcome(socket)
    serverSends(socket, { type: 'state', data: lobbyState(2) })
    serverSends(socket, { type: 'cutscene', data: { id: 'night_falls' } })
    serverSends(socket, { type: 'error', data: { code: 'rate_limited', message: 'x' } })
    serverSends(socket, { type: 'pong' })
    socket.handlers.onMessage('{hỏng')
    expect(messages.map((message) => message.type)).toEqual([
      'welcome',
      'state',
      'cutscene',
      'error',
    ])
  })

  it('gắn req_id cho lệnh và trả kết quả theo ack hoặc error', async () => {
    const { sockets, connection } = setup()
    connection.start()
    const socket = sockets.latest()
    socket.handlers.onOpen()
    welcome(socket)

    const started = connection.request({ type: 'start_game' })
    const voted = connection.request({ type: 'vote', data: { target: null } })
    expect(socket.sent.slice(1)).toEqual([
      { type: 'start_game', req_id: 'c-1' },
      { type: 'vote', data: { target: null }, req_id: 'c-2' },
    ])
    serverSends(socket, { type: 'ack', data: { req_id: 'c-1' } })
    serverSends(socket, {
      type: 'error',
      data: { req_id: 'c-2', code: 'invalid_phase', message: 'không phải lúc' },
    })
    expect(await started).toEqual({ ok: true })
    expect(await voted).toEqual({ ok: false, code: 'invalid_phase', message: 'không phải lúc' })
  })

  it('lệnh hết hạn chờ hoặc gửi khi chưa sẵn sàng thì thất bại', async () => {
    const { sockets, connection } = setup()
    connection.start()
    expect(await connection.request({ type: 'ready' })).toMatchObject({
      ok: false,
      code: 'disconnected',
    })
    const socket = sockets.latest()
    socket.handlers.onOpen()
    welcome(socket)
    const waiting = connection.request({ type: 'ready' })
    vi.advanceTimersByTime(5000)
    expect(await waiting).toMatchObject({ ok: false, code: 'timeout' })
  })

  it('mã đóng 4001–4006 kết thúc phiên, không kết nối lại', () => {
    const { sockets, statuses, ends, connection } = setup()
    connection.start()
    const socket = sockets.latest()
    socket.handlers.onOpen()
    welcome(socket)
    socket.handlers.onClose(4003)
    vi.advanceTimersByTime(60_000)
    expect(ends).toEqual(['session_replaced'])
    expect(statuses.at(-1)).toBe('closed')
    expect(sockets.sockets).toHaveLength(1)
  })

  it('mất kết nối sau khi đã mở thì kết nối lại theo backoff và gửi lại auth', async () => {
    const { sockets, statuses, connection } = setup()
    connection.start()
    const first = sockets.latest()
    first.handlers.onOpen()
    welcome(first)
    const pending = connection.request({ type: 'ready' })
    first.handlers.onClose(1006)
    expect(await pending).toMatchObject({ ok: false, code: 'disconnected' })
    expect(statuses.at(-1)).toBe('reconnecting')

    vi.advanceTimersByTime(999)
    expect(sockets.sockets).toHaveLength(1)
    vi.advanceTimersByTime(1)
    const second = sockets.latest()
    expect(sockets.sockets).toHaveLength(2)
    second.handlers.onOpen()
    second.handlers.onClose(1000)
    vi.advanceTimersByTime(1999)
    expect(sockets.sockets).toHaveLength(2)
    vi.advanceTimersByTime(1)
    const third = sockets.latest()
    third.handlers.onOpen()
    expect(third.sent[0]).toEqual({
      type: 'auth',
      data: { token: 'secret-token', protocol_version: 1 },
    })
    welcome(third)
    expect(statuses.at(-1)).toBe('open')

    third.handlers.onClose(1013)
    vi.advanceTimersByTime(1000)
    expect(sockets.sockets).toHaveLength(4)
  })

  it('không mở được kết nối: hỏi server phòng còn không để quyết định', async () => {
    const gone = setup(async () => false)
    gone.connection.start()
    gone.sockets.latest().handlers.onClose(1006)
    await vi.advanceTimersByTimeAsync(0)
    expect(gone.ends).toEqual(['room_gone'])
    expect(gone.statuses.at(-1)).toBe('closed')

    const offline = setup(async () => null)
    offline.connection.start()
    offline.sockets.latest().handlers.onClose(1006)
    await vi.advanceTimersByTimeAsync(1000)
    expect(offline.ends).toEqual([])
    expect(offline.sockets.sockets).toHaveLength(2)
  })

  it('stop đóng socket với mã 1000, hủy hẹn giờ và bỏ qua sự kiện đến muộn', () => {
    const { sockets, statuses, ends, messages, connection } = setup()
    connection.start()
    const socket = sockets.latest()
    socket.handlers.onOpen()
    welcome(socket)
    connection.stop()
    expect(socket.closedWith).toBe(1000)
    expect(statuses.at(-1)).toBe('closed')
    serverSends(socket, { type: 'state', data: lobbyState(3) })
    socket.handlers.onClose(4002)
    vi.advanceTimersByTime(60_000)
    expect(messages.map((message) => message.type)).toEqual(['welcome'])
    expect(ends).toEqual([])
    expect(sockets.sockets).toHaveLength(1)
  })

  it('resume khi đang chờ backoff thì kết nối lại ngay', () => {
    const { sockets, statuses, connection } = setup()
    connection.start()
    const first = sockets.latest()
    first.handlers.onOpen()
    welcome(first)
    first.handlers.onClose(1006)
    vi.advanceTimersByTime(500)
    connection.resume()
    expect(sockets.sockets).toHaveLength(2)
    expect(statuses.at(-1)).toBe('reconnecting')
    vi.advanceTimersByTime(60_000)
    expect(sockets.sockets).toHaveLength(2)
  })

  it('resume khi đang mở thì ping thử; server trả lời thì giữ, im lặng thì bỏ socket cũ', async () => {
    const { sockets, statuses, connection, messages } = setup()
    connection.start()
    const first = sockets.latest()
    first.handlers.onOpen()
    welcome(first)

    connection.resume()
    connection.resume()
    expect(first.sent.slice(1)).toEqual([{ type: 'ping' }])
    serverSends(first, { type: 'pong', data: {} })
    vi.advanceTimersByTime(5_000)
    expect(sockets.sockets).toHaveLength(1)

    connection.resume()
    const pending = connection.request({ type: 'ready' })
    vi.advanceTimersByTime(4_999)
    expect(sockets.sockets).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(await pending).toMatchObject({ ok: false, code: 'disconnected' })
    expect(first.closedWith).toBe(1000)
    expect(sockets.sockets).toHaveLength(2)
    expect(statuses.at(-1)).toBe('reconnecting')

    serverSends(first, { type: 'state', data: lobbyState(3) })
    first.handlers.onClose(4003)
    expect(messages.map((message) => message.type)).toEqual(['welcome'])

    const second = sockets.latest()
    second.handlers.onOpen()
    welcome(second)
    expect(statuses.at(-1)).toBe('open')
  })

  it('resume không làm gì khi đã dừng hoặc đang mở dở', () => {
    const { sockets, connection } = setup()
    connection.resume()
    expect(sockets.sockets).toHaveLength(0)
    connection.start()
    connection.resume()
    vi.advanceTimersByTime(10_000)
    expect(sockets.sockets).toHaveLength(1)
    expect(sockets.latest().sent).toEqual([])
  })
})

describe('message closing và hạn chờ welcome', () => {
  it('closing kết thúc phiên ngay, tự đóng socket, bỏ qua close frame đến sau', async () => {
    const { sockets, statuses, ends, connection } = setup()
    connection.start()
    const socket = sockets.latest()
    socket.handlers.onOpen()
    welcome(socket)
    const leave = connection.request({ type: 'leave' })
    const reqId = (socket.sent.at(-1) as { req_id: string }).req_id
    serverSends(socket, { type: 'ack', data: { req_id: reqId } })
    serverSends(socket, { type: 'closing', data: { code: 4006, reason: 'left' } })
    expect(await leave).toEqual({ ok: true })
    expect(ends).toEqual(['left'])
    expect(statuses.at(-1)).toBe('closed')
    expect(socket.closedWith).toBe(1000)

    socket.handlers.onClose(4006)
    vi.advanceTimersByTime(60_000)
    expect(ends).toEqual(['left'])
    expect(sockets.sockets).toHaveLength(1)
  })

  it('closing với mã không kết thúc phiên thì kết nối lại đúng một lần', () => {
    const { sockets, statuses, connection } = setup()
    connection.start()
    const socket = sockets.latest()
    socket.handlers.onOpen()
    welcome(socket)
    serverSends(socket, { type: 'closing', data: { code: 1013, reason: 'try_again_later' } })
    expect(statuses.at(-1)).toBe('reconnecting')
    socket.handlers.onClose(1013)
    vi.advanceTimersByTime(1000)
    expect(sockets.sockets).toHaveLength(2)
    vi.advanceTimersByTime(60_000)
    expect(sockets.sockets).toHaveLength(2)
  })

  it('token sai báo bằng closing 4001 trước khi có welcome', () => {
    const { sockets, ends, connection } = setup()
    connection.start()
    const socket = sockets.latest()
    socket.handlers.onOpen()
    serverSends(socket, { type: 'closing', data: { code: 4001, reason: 'auth_failed' } })
    expect(ends).toEqual(['auth_failed'])
  })

  it('quá 15 giây chưa có welcome thì bỏ socket và kết nối lại', () => {
    const { sockets, statuses, connection } = setup()
    connection.start()
    const socket = sockets.latest()
    socket.handlers.onOpen()
    vi.advanceTimersByTime(14_999)
    expect(socket.closedWith).toBeNull()
    vi.advanceTimersByTime(1)
    expect(socket.closedWith).toBe(1000)
    expect(statuses.at(-1)).toBe('reconnecting')
    vi.advanceTimersByTime(1000)
    expect(sockets.sockets).toHaveLength(2)

    const next = sockets.latest()
    next.handlers.onOpen()
    welcome(next)
    vi.advanceTimersByTime(60_000)
    expect(next.closedWith).toBeNull()
    expect(statuses.at(-1)).toBe('open')
  })
})
