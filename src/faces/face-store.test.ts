import { describe, expect, it } from 'vitest'
import type { PlayerView } from '../protocol/generated/PlayerView'
import { createRoomStore } from '../store/room-store'
import { lobbyPlayer, lobbyState } from '../test/fixtures'
import { type FaceLoader, createFaceStore, wantedFaces, watchFaces } from './face-store'

type Pending = { readonly playerId: string; readonly resolve: (photo: Blob | null) => void }

function fakeLoader() {
  const pending: Pending[] = []
  const revoked: string[] = []
  let created = 0
  const loader: FaceLoader = {
    fetchFace: (playerId) =>
      new Promise((resolve) => {
        pending.push({ playerId, resolve })
      }),
    createUrl: () => {
      created += 1
      return `blob:${created}`
    },
    revokeUrl: (url) => {
      revoked.push(url)
    },
  }
  return { loader, pending, revoked }
}

function push(store: ReturnType<typeof createRoomStore>, version: number, players: PlayerView[]) {
  store.getState().receive({ type: 'state', data: { ...lobbyState(version), players } }, 0)
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0))
const photo = new Blob([new Uint8Array(4)], { type: 'image/jpeg' })

describe('ảnh mặt', () => {
  it('chỉ lấy người có số phiên bản ảnh', () => {
    const wanted = wantedFaces([
      lobbyPlayer(0, { face: 3 }),
      lobbyPlayer(1),
      lobbyPlayer(2, { face: 1 }),
    ])
    expect([...wanted]).toEqual([
      ['player-0', 3],
      ['player-2', 1],
    ])
  })

  it('tải ảnh khi có phiên bản mới, giữ ảnh cũ tới khi ảnh mới về', async () => {
    const room = createRoomStore()
    const faces = createFaceStore()
    const { loader, pending, revoked } = fakeLoader()
    const stop = watchFaces(room, faces, loader)

    push(room, 1, [lobbyPlayer(0, { face: 1 })])
    expect(pending.map((call) => call.playerId)).toEqual(['player-0'])
    pending[0]?.resolve(photo)
    await tick()
    expect(faces.getState()['player-0']).toEqual({ revision: 1, url: 'blob:1' })

    push(room, 2, [lobbyPlayer(0, { face: 1 }), lobbyPlayer(1)])
    expect(pending).toHaveLength(1)

    push(room, 3, [lobbyPlayer(0, { face: 4 }), lobbyPlayer(1)])
    expect(faces.getState()['player-0']?.url).toBe('blob:1')
    pending[1]?.resolve(photo)
    await tick()
    expect(faces.getState()['player-0']).toEqual({ revision: 4, url: 'blob:2' })
    expect(revoked).toEqual(['blob:1'])
    stop()
  })

  it('bỏ ảnh khi người chơi xóa ảnh hoặc rời phòng, và dọn hết khi dừng', async () => {
    const room = createRoomStore()
    const faces = createFaceStore()
    const { loader, pending, revoked } = fakeLoader()
    const stop = watchFaces(room, faces, loader)

    push(room, 1, [lobbyPlayer(0, { face: 1 }), lobbyPlayer(1, { face: 2 })])
    for (const call of pending) {
      call.resolve(photo)
    }
    await tick()
    push(room, 2, [lobbyPlayer(0)])
    expect(faces.getState()['player-0']).toBeUndefined()
    expect(faces.getState()['player-1']).toBeUndefined()
    expect(revoked.sort()).toEqual(['blob:1', 'blob:2'])

    push(room, 3, [lobbyPlayer(0, { face: 5 })])
    pending.at(-1)?.resolve(photo)
    await tick()
    stop()
    expect(revoked).toContain('blob:3')
    expect(faces.getState()).toEqual({})
  })

  it('bỏ kết quả về muộn của phiên bản đã cũ hoặc tải lỗi', async () => {
    const room = createRoomStore()
    const faces = createFaceStore()
    const { loader, pending } = fakeLoader()
    const stop = watchFaces(room, faces, loader)

    push(room, 1, [lobbyPlayer(0, { face: 1 })])
    push(room, 2, [lobbyPlayer(0, { face: 2 })])
    pending[0]?.resolve(photo)
    await tick()
    expect(faces.getState()['player-0']).toBeUndefined()

    pending[1]?.resolve(null)
    await tick()
    expect(faces.getState()['player-0']).toBeUndefined()

    push(room, 3, [lobbyPlayer(0, { face: 2 }), lobbyPlayer(1)])
    expect(pending).toHaveLength(3)
    pending[2]?.resolve(photo)
    await tick()
    expect(faces.getState()['player-0']?.revision).toBe(2)
    stop()
  })
})
