import { endpoints } from '../config'
import { type KeyValueStorage, createCredentialStore } from '../net/credentials'
import { createRoomsApi } from '../net/http'

const browserStorage: KeyValueStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: (key) => window.localStorage.removeItem(key),
}

export const roomsApi = endpoints ? createRoomsApi(endpoints.httpBase) : null

export const credentialStore = createCredentialStore(browserStorage)
