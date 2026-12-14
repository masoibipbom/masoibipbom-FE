import { describe, expect, it } from 'vitest'
import { type KeyValueStorage, createCredentialStore } from './credentials'

function memoryStorage(): KeyValueStorage & { readonly data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  }
}

describe('credential store', () => {
  it('lưu, đọc và xóa token theo mã phòng', () => {
    const storage = memoryStorage()
    const store = createCredentialStore(storage)
    store.save('012345', { playerId: 'p1', token: 't1' })
    store.save('999999', { playerId: 'p2', token: 't2' })
    expect(store.load('012345')).toEqual({ playerId: 'p1', token: 't1' })
    store.clear('012345')
    expect(store.load('012345')).toBeNull()
    expect(store.load('999999')).toEqual({ playerId: 'p2', token: 't2' })
  })

  it('bỏ qua dữ liệu hỏng và lỗi của storage', () => {
    const storage = memoryStorage()
    storage.setItem('masoibipbom:room:012345', '{hỏng')
    storage.setItem('masoibipbom:room:111111', JSON.stringify({ playerId: 1, token: 't' }))
    const store = createCredentialStore(storage)
    expect(store.load('012345')).toBeNull()
    expect(store.load('111111')).toBeNull()

    const broken = createCredentialStore({
      getItem: () => {
        throw new Error('chặn')
      },
      setItem: () => {
        throw new Error('đầy')
      },
      removeItem: () => {
        throw new Error('chặn')
      },
    })
    expect(broken.load('012345')).toBeNull()
    expect(() => broken.save('012345', { playerId: 'p', token: 't' })).not.toThrow()
    expect(() => broken.clear('012345')).not.toThrow()
  })
})
