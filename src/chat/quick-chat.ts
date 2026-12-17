import type { StateView } from '../protocol/generated/StateView'
import type { ChatMessage, RoomSnapshot } from '../store/room-store'

export const CHAT_COOLDOWN_MS = 2000
export const BUBBLE_MS = 4000
const GATHERING_BOTTOM = 0.5

export function canChat(view: StateView): boolean {
  if (view.room.status !== 'in_game') {
    return true
  }
  const you = view.players.find((player) => player.id === view.you.player_id)
  return you !== undefined && you.alive && !you.is_spectator
}

export function coversGathering(sheetTop: number, viewportHeight: number): boolean {
  return sheetTop < viewportHeight * GATHERING_BOTTOM
}

export type ChatLine = ChatMessage & { readonly playerId: string }

export function latestChats(chats: RoomSnapshot['chats'], limit: number): readonly ChatLine[] {
  return Object.entries(chats)
    .flatMap(([playerId, chat]) => (chat ? [{ ...chat, playerId }] : []))
    .sort((a, b) => a.seq - b.seq)
    .slice(-limit)
}

export type PanelRoom = {
  readonly viewportHeight: number
  readonly anchorTop: number
  readonly panelHeight: number
  readonly gap: number
  readonly topMargin: number
}

export function panelTop({
  viewportHeight,
  anchorTop,
  panelHeight,
  gap,
  topMargin,
}: PanelRoom): number {
  const aboveAnchor = anchorTop - gap - panelHeight
  const lowest = Math.max(topMargin, viewportHeight - gap - panelHeight)
  return Math.min(Math.max(topMargin, aboveAnchor), lowest)
}

export function clampBubbleX(x: number, width: number, halfBubble: number): number {
  if (width <= halfBubble * 2) {
    return width / 2
  }
  return Math.min(Math.max(x, halfBubble), width - halfBubble)
}

export function incomingChatSeq(
  snapshot: Pick<RoomSnapshot, 'chats' | 'chatSeq'>,
  youId: string | undefined,
): number | null {
  for (const [playerId, chat] of Object.entries(snapshot.chats)) {
    if (chat?.seq === snapshot.chatSeq) {
      return playerId === youId ? null : chat.seq
    }
  }
  return null
}
