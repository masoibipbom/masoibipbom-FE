import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ChatPhrase } from '../protocol/generated/ChatPhrase'
import { createRoomStore } from '../store/room-store'
import { watchChatExpiry } from './chat-expiry'
import { BUBBLE_MS } from './quick-chat'

describe('watchChatExpiry', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  function setup() {
    const store = createRoomStore()
    const stop = watchChatExpiry(store)
    const say = (playerId: string, phrase: ChatPhrase) =>
      store.getState().receive({ type: 'chat', data: { player_id: playerId, phrase } }, 0)
    return { store, stop, say }
  }

  it('xóa mọi câu đúng giờ, kể cả khi nhiều người nói cùng lúc', () => {
    const { store, say } = setup()
    say('a', 'crying')
    say('b', 'liar')
    say('c', 'agree')
    vi.advanceTimersByTime(BUBBLE_MS - 1)
    expect(Object.values(store.getState().chats).filter(Boolean)).toHaveLength(3)
    vi.advanceTimersByTime(1)
    expect(Object.values(store.getState().chats).filter(Boolean)).toHaveLength(0)
  })

  it('câu mới của cùng một người được tính giờ lại từ đầu', () => {
    const { store, say } = setup()
    say('a', 'crying')
    vi.advanceTimersByTime(BUBBLE_MS - 1000)
    say('a', 'liar')
    vi.advanceTimersByTime(BUBBLE_MS - 1)
    expect(store.getState().chats.a?.phrase).toBe('liar')
    vi.advanceTimersByTime(1)
    expect(store.getState().chats.a).toBeUndefined()
  })

  it('dừng theo dõi thì hủy mọi hẹn giờ', () => {
    const { stop, say } = setup()
    say('a', 'crying')
    stop()
    expect(vi.getTimerCount()).toBe(0)
  })
})
