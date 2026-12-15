import type { RoomStore } from '../store/room-store'
import { BUBBLE_MS } from './quick-chat'

export function watchChatExpiry(store: RoomStore): () => void {
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const unsubscribe = store.subscribe((state, previous) => {
    if (state.chatSeq <= previous.chatSeq) {
      return
    }
    for (const [playerId, chat] of Object.entries(state.chats)) {
      if (!chat || chat.seq <= previous.chatSeq) {
        continue
      }
      const timer = setTimeout(() => {
        timers.delete(timer)
        store.getState().expireChat(playerId, chat.seq)
      }, BUBBLE_MS)
      timers.add(timer)
    }
  })
  return () => {
    unsubscribe()
    for (const timer of timers) {
      clearTimeout(timer)
    }
  }
}
