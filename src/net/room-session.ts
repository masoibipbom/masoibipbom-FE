import type { ApiEndpoints } from '../config'
import type { ConnectionEnd } from '../protocol/constants'
import type { RoomStore } from '../store/room-store'
import { type RoomConnection, type SocketFactory, createRoomConnection } from './connection'
import type { CredentialStore, RoomCredentials } from './credentials'
import { type RoomsApi, roomSocketUrl } from './http'

const ENDS_THAT_INVALIDATE_TOKEN: ReadonlySet<ConnectionEnd> = new Set([
  'auth_failed',
  'kicked',
  'room_closed',
  'left',
  'room_gone',
])

export function forgetsCredentials(end: ConnectionEnd): boolean {
  return ENDS_THAT_INVALIDATE_TOKEN.has(end)
}

export type RoomSessionOptions = {
  readonly endpoints: ApiEndpoints
  readonly code: string
  readonly credentials: RoomCredentials
  readonly api: RoomsApi
  readonly store: RoomStore
  readonly credentialStore: CredentialStore
  readonly socketFactory?: SocketFactory
}

export function connectRoom(options: RoomSessionOptions): RoomConnection {
  const { store, code } = options
  store.getState().reset()
  const connection = createRoomConnection({
    url: roomSocketUrl(options.endpoints.wsBase, code),
    token: options.credentials.token,
    socketFactory: options.socketFactory,
    onMessage: (message, receivedAt) => store.getState().receive(message, receivedAt),
    onStatus: (status) => store.getState().setStatus(status),
    onEnd: (end) => {
      if (forgetsCredentials(end)) {
        options.credentialStore.clear(code)
      }
      store.getState().setEnd(end)
    },
    roomExists: async () => {
      const result = await options.api.getRoom(code)
      if (result.ok) {
        return true
      }
      if (result.failure.kind === 'server' && result.failure.status === 404) {
        return false
      }
      return null
    },
  })
  connection.start()
  return connection
}
