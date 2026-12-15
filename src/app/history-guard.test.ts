import { describe, expect, it } from 'vitest'
import { ensureGuardEntry, guardHistory, isGuarded, type WindowLike } from './history-guard'

type Entry = { readonly state: unknown; readonly url: string }

function fakeWindow(url: string, state: unknown) {
  const entries: Entry[] = [{ state, url }]
  let index = 0
  const listeners = new Set<() => void>()
  const win: WindowLike = {
    history: {
      get state() {
        return entries[index]?.state ?? null
      },
      pushState(data, _unused, next) {
        entries.splice(index + 1)
        entries.push({ state: data, url: String(next ?? entries[index]?.url ?? '') })
        index = entries.length - 1
      },
    },
    location: {
      get href() {
        return entries[index]?.url ?? ''
      },
    },
    addEventListener: (_type, listener) => listeners.add(listener),
    removeEventListener: (_type, listener) => listeners.delete(listener),
  }
  const back = () => {
    index = Math.max(0, index - 1)
    listeners.forEach((listener) => listener())
  }
  return { win, entries, back, at: () => index }
}

describe('ensureGuardEntry', () => {
  it('đẩy thêm một bản sao cùng URL, giữ nguyên state của router', () => {
    const { win, entries } = fakeWindow('/room/123456', { usr: null, key: 'k1', idx: 3 })
    ensureGuardEntry(win.history, win.location.href)
    expect(entries).toHaveLength(2)
    expect(entries[1]).toEqual({
      url: '/room/123456',
      state: { usr: null, key: 'k1', idx: 3, swipeGuard: true },
    })
  })

  it('không đẩy thêm khi mục hiện tại đã là bản sao', () => {
    const { win, entries } = fakeWindow('/', null)
    ensureGuardEntry(win.history, win.location.href)
    ensureGuardEntry(win.history, win.location.href)
    expect(entries).toHaveLength(2)
    expect(isGuarded(entries[1]?.state)).toBe(true)
    expect(isGuarded(entries[0]?.state)).toBe(false)
  })
})

describe('guardHistory', () => {
  it('quay lại thì vẫn ở cùng URL và bản sao được đẩy lại', () => {
    const { win, entries, back, at } = fakeWindow('/room/123456', { key: 'k1', idx: 0 })
    const stop = guardHistory(win)
    ensureGuardEntry(win.history, win.location.href)
    back()
    expect(win.location.href).toBe('/room/123456')
    expect(isGuarded(win.history.state)).toBe(true)
    expect(at()).toBe(1)
    back()
    back()
    expect(win.location.href).toBe('/room/123456')
    expect(entries).toHaveLength(2)
    stop()
    back()
    expect(isGuarded(win.history.state)).toBe(false)
  })
})
