import { describe, expect, it } from 'vitest'
import { markCoverSeen, shouldShowCover } from './cover'

function memoryStorage() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value)
    },
  }
}

const blockedStorage = {
  getItem: (): string | null => {
    throw new Error('bị chặn')
  },
  setItem: (): void => {
    throw new Error('bị chặn')
  },
}

describe('shouldShowCover', () => {
  it('hiện ở lần mở đầu, kể cả vào bằng QR, rồi thôi sau khi đã chạm', () => {
    const storage = memoryStorage()
    expect(shouldShowCover('/', storage)).toBe(true)
    expect(shouldShowCover('/join/123456', storage)).toBe(true)
    markCoverSeen(storage)
    expect(shouldShowCover('/', storage)).toBe(false)
    expect(shouldShowCover('/join/123456', storage)).toBe(false)
  })

  it('không chặn người vào thẳng phòng', () => {
    expect(shouldShowCover('/room/123456', memoryStorage())).toBe(false)
  })

  it('không có sessionStorage thì vẫn hiện và không báo lỗi', () => {
    expect(shouldShowCover('/', null)).toBe(true)
    expect(shouldShowCover('/', blockedStorage)).toBe(true)
    expect(() => markCoverSeen(blockedStorage)).not.toThrow()
  })
})
