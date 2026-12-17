import { describe, expect, it } from 'vitest'
import { type FetchLike, createRoomsApi, roomSocketUrl } from './http'

type Call = { readonly url: string; readonly init: RequestInit | undefined }

function fakeFetch(status: number, body: unknown): { fetch: FetchLike; calls: Call[] } {
  const calls: Call[] = []
  return {
    calls,
    fetch: async (url, init) => {
      calls.push({ url, init })
      return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
    },
  }
}

describe('rooms api', () => {
  it('tạo phòng: POST nickname dạng JSON và trả code, player_id, token', async () => {
    const server = fakeFetch(201, { code: '012345', player_id: 'p1', token: 't' })
    const api = createRoomsApi('http://localhost:8080', server.fetch)
    const result = await api.createRoom('An')
    expect(result).toEqual({ ok: true, data: { code: '012345', player_id: 'p1', token: 't' } })
    expect(server.calls[0]?.url).toBe('http://localhost:8080/api/v1/rooms')
    expect(server.calls[0]?.init?.method).toBe('POST')
    expect(server.calls[0]?.init?.body).toBe(JSON.stringify({ nickname: 'An' }))
  })

  it('vào phòng và xem phòng dùng đúng đường dẫn', async () => {
    const join = fakeFetch(201, { player_id: 'p2', token: 't2' })
    await createRoomsApi('http://h', join.fetch).joinRoom('012345', 'Bình')
    expect(join.calls[0]?.url).toBe('http://h/api/v1/rooms/012345/players')

    const info = fakeFetch(200, {
      code: '012345',
      status: 'lobby',
      player_count: 3,
      max_players: 15,
    })
    const result = await createRoomsApi('http://h', info.fetch).getRoom('012345')
    expect(info.calls[0]?.url).toBe('http://h/api/v1/rooms/012345')
    expect(result.ok && result.data.status).toBe('lobby')
  })

  it('trả lỗi có code khi server từ chối', async () => {
    const server = fakeFetch(409, { error: { code: 'nickname_taken', message: 'trùng' } })
    const result = await createRoomsApi('http://h', server.fetch).joinRoom('012345', 'An')
    expect(result).toEqual({
      ok: false,
      failure: { kind: 'server', status: 409, code: 'nickname_taken', message: 'trùng' },
    })
  })

  it('phân biệt lỗi mạng và response không đúng dạng', async () => {
    const offline: FetchLike = async () => {
      throw new TypeError('mất mạng')
    }
    expect(await createRoomsApi('http://h', offline).getRoom('012345')).toEqual({
      ok: false,
      failure: { kind: 'network' },
    })
    const html = fakeFetch(502, '<html>')
    expect(await createRoomsApi('http://h', html.fetch).getRoom('012345')).toEqual({
      ok: false,
      failure: { kind: 'unexpected', status: 502 },
    })
    const wrongShape = fakeFetch(200, { code: '012345' })
    expect(await createRoomsApi('http://h', wrongShape.fetch).getRoom('012345')).toEqual({
      ok: false,
      failure: { kind: 'unexpected', status: 200 },
    })
  })
})

describe('ảnh mặt qua HTTP', () => {
  function rawFetch(response: () => Response): { fetch: FetchLike; calls: Call[] } {
    const calls: Call[] = []
    return {
      calls,
      fetch: async (url, init) => {
        calls.push({ url, init })
        return response()
      },
    }
  }

  it('tải ảnh lên bằng PUT JPEG kèm token ở header, không đưa token lên URL', async () => {
    const server = rawFetch(() => new Response(null, { status: 204 }))
    const photo = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: 'image/jpeg' })
    const result = await createRoomsApi('http://h', server.fetch).uploadFace('012345', 'tk', photo)
    expect(result).toEqual({ ok: true, data: null })
    const call = server.calls[0]
    expect(call?.url).toBe('http://h/api/v1/rooms/012345/face')
    expect(call?.url).not.toContain('tk')
    expect(call?.init?.method).toBe('PUT')
    expect(call?.init?.headers).toEqual({
      authorization: 'Bearer tk',
      'content-type': 'image/jpeg',
    })
    expect(call?.init?.body).toBe(photo)
  })

  it('xóa ảnh bằng DELETE và báo lỗi khi phòng không còn ở lobby', async () => {
    const server = rawFetch(
      () =>
        new Response(JSON.stringify({ error: { code: 'not_in_lobby', message: 'đang chơi' } }), {
          status: 409,
        }),
    )
    const result = await createRoomsApi('http://h', server.fetch).deleteFace('012345', 'tk')
    expect(server.calls[0]?.init?.method).toBe('DELETE')
    expect(result).toEqual({
      ok: false,
      failure: { kind: 'server', status: 409, code: 'not_in_lobby', message: 'đang chơi' },
    })
  })

  it('tải ảnh của người khác về dạng Blob', async () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xd9])
    const server = rawFetch(
      () => new Response(bytes, { status: 200, headers: { 'content-type': 'image/jpeg' } }),
    )
    const result = await createRoomsApi('http://h', server.fetch).getFace('012345', 'tk', 'p 1')
    expect(server.calls[0]?.url).toBe('http://h/api/v1/rooms/012345/players/p%201/face')
    expect(server.calls[0]?.init?.headers).toEqual({ authorization: 'Bearer tk' })
    expect(result.ok && result.data.size).toBe(4)

    const empty = rawFetch(() => new Response(null, { status: 200 }))
    expect(await createRoomsApi('http://h', empty.fetch).getFace('012345', 'tk', 'p')).toEqual({
      ok: false,
      failure: { kind: 'unexpected', status: 200 },
    })
  })
})

describe('roomSocketUrl', () => {
  it('ghép đường dẫn WebSocket của phòng', () => {
    expect(roomSocketUrl('wss://api.example.com', '012345')).toBe(
      'wss://api.example.com/api/v1/rooms/012345/ws',
    )
  })
})
