import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import type { PlayerView } from '../protocol/generated/PlayerView'
import type { RoomStore } from '../store/room-store'

export type FaceEntry = {
  readonly revision: number
  readonly url: string
}

export type FaceImages = Readonly<Record<string, FaceEntry | undefined>>

export type FaceStore = ReturnType<typeof createFaceStore>

export function createFaceStore() {
  return createStore<FaceImages>()(() => ({}))
}

export const faceStore = createFaceStore()

export function useFaceUrl(playerId: string | undefined): string | null {
  return useStore(faceStore, (faces) =>
    playerId === undefined ? null : (faces[playerId]?.url ?? null),
  )
}

export function wantedFaces(
  players: readonly Pick<PlayerView, 'id' | 'face'>[] | undefined,
): ReadonlyMap<string, number> {
  const wanted = new Map<string, number>()
  for (const player of players ?? []) {
    if (typeof player.face === 'number') {
      wanted.set(player.id, player.face)
    }
  }
  return wanted
}

export type FaceLoader = {
  fetchFace(playerId: string): Promise<Blob | null>
  createUrl(photo: Blob): string
  revokeUrl(url: string): void
}

export function watchFaces(room: RoomStore, faces: FaceStore, loader: FaceLoader): () => void {
  const loading = new Map<string, number>()
  let wanted: ReadonlyMap<string, number> = new Map()
  let stopped = false

  function drop(playerId: string) {
    const entry = faces.getState()[playerId]
    if (entry) {
      loader.revokeUrl(entry.url)
      faces.setState({ [playerId]: undefined })
    }
  }

  async function load(playerId: string, revision: number) {
    loading.set(playerId, revision)
    const photo = await loader.fetchFace(playerId).catch(() => null)
    if (loading.get(playerId) === revision) {
      loading.delete(playerId)
    }
    if (stopped || photo === null || wanted.get(playerId) !== revision) {
      return
    }
    const previous = faces.getState()[playerId]
    faces.setState({ [playerId]: { revision, url: loader.createUrl(photo) } })
    if (previous) {
      loader.revokeUrl(previous.url)
    }
  }

  function sync(players: readonly PlayerView[] | undefined) {
    wanted = wantedFaces(players)
    for (const playerId of Object.keys(faces.getState())) {
      if (!wanted.has(playerId)) {
        drop(playerId)
      }
    }
    for (const [playerId, revision] of wanted) {
      if (faces.getState()[playerId]?.revision === revision) {
        continue
      }
      if (loading.get(playerId) === revision) {
        continue
      }
      void load(playerId, revision)
    }
  }

  sync(room.getState().view?.players)
  const unsubscribe = room.subscribe((state, previous) => {
    if (state.view?.players !== previous.view?.players) {
      sync(state.view?.players)
    }
  })

  return () => {
    stopped = true
    unsubscribe()
    for (const entry of Object.values(faces.getState())) {
      if (entry) {
        loader.revokeUrl(entry.url)
      }
    }
    faces.setState({}, true)
  }
}
