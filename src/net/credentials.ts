export type RoomCredentials = {
  readonly playerId: string
  readonly token: string
}

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export type CredentialStore = {
  load(code: string): RoomCredentials | null
  save(code: string, credentials: RoomCredentials): void
  clear(code: string): void
}

const KEY_PREFIX = 'masoibipbom:room:'

export function createCredentialStore(storage: KeyValueStorage): CredentialStore {
  const key = (code: string) => `${KEY_PREFIX}${code}`
  return {
    load(code) {
      let raw: string | null
      try {
        raw = storage.getItem(key(code))
      } catch {
        return null
      }
      if (raw === null) {
        return null
      }
      let value: unknown
      try {
        value = JSON.parse(raw)
      } catch {
        return null
      }
      if (
        typeof value === 'object' &&
        value !== null &&
        'playerId' in value &&
        'token' in value &&
        typeof value.playerId === 'string' &&
        typeof value.token === 'string'
      ) {
        return { playerId: value.playerId, token: value.token }
      }
      return null
    },
    save(code, credentials) {
      try {
        storage.setItem(key(code), JSON.stringify(credentials))
      } catch {
        return
      }
    },
    clear(code) {
      try {
        storage.removeItem(key(code))
      } catch {
        return
      }
    },
  }
}
