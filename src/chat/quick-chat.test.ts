import { describe, expect, it } from 'vitest'
import { lobbyPlayer, lobbyState } from '../test/fixtures'
import type { PlayerView } from '../protocol/generated/PlayerView'
import type { RoomStatusView } from '../protocol/generated/RoomStatusView'
import {
  canChat,
  clampBubbleX,
  coversGathering,
  incomingChatSeq,
  latestChats,
  panelTop,
} from './quick-chat'

function viewAs(status: RoomStatusView, overrides: Partial<PlayerView>) {
  const base = lobbyState(1)
  const you = lobbyPlayer(0, { ...overrides, id: base.you.player_id })
  return { ...base, room: { ...base.room, status }, players: [you, lobbyPlayer(1)] }
}

describe('canChat', () => {
  it('trong ván chỉ người chơi còn sống được chat', () => {
    expect(canChat(viewAs('in_game', {}))).toBe(true)
    expect(canChat(viewAs('in_game', { alive: false }))).toBe(false)
    expect(canChat(viewAs('in_game', { is_spectator: true }))).toBe(false)
  })

  it('ở phòng chờ và khi hết ván thì ai cũng chat được', () => {
    expect(canChat(viewAs('lobby', { is_spectator: true }))).toBe(true)
    expect(canChat(viewAs('game_over', { alive: false }))).toBe(true)
    expect(canChat(viewAs('game_over', { is_spectator: true }))).toBe(true)
  })
})

describe('coversGathering', () => {
  it('bảng cao quá nửa màn hình thì che nhân vật', () => {
    expect(coversGathering(260, 844)).toBe(true)
    expect(coversGathering(462, 844)).toBe(false)
    expect(coversGathering(670, 844)).toBe(false)
  })
})

describe('latestChats', () => {
  it('lấy các câu mới nhất theo thứ tự gửi, bỏ câu đã hết giờ', () => {
    const chats = {
      c: { phrase: 'liar', seq: 4 },
      a: { phrase: 'crying', seq: 2 },
      b: undefined,
      d: { phrase: 'agree', seq: 3 },
    } as const
    expect(latestChats(chats, 2)).toEqual([
      { playerId: 'd', phrase: 'agree', seq: 3 },
      { playerId: 'c', phrase: 'liar', seq: 4 },
    ])
    expect(latestChats({}, 2)).toEqual([])
  })
})

describe('panelTop', () => {
  const room = { viewportHeight: 844, panelHeight: 340, gap: 10, topMargin: 10 }

  it('nằm ngay trên nút khi đủ chỗ', () => {
    expect(panelTop({ ...room, anchorTop: 600 })).toBe(250)
  })

  it('tụt xuống để không tràn mép trên khi bảng dưới mở cao', () => {
    expect(panelTop({ ...room, anchorTop: 190 })).toBe(10)
  })

  it('không tràn mép dưới và không âm trên màn rất thấp', () => {
    expect(panelTop({ ...room, anchorTop: 2000 })).toBe(494)
    expect(panelTop({ ...room, viewportHeight: 300, anchorTop: 200 })).toBe(10)
  })
})

describe('clampBubbleX', () => {
  it('giữ bong bóng trong màn hình', () => {
    expect(clampBubbleX(200, 390, 72)).toBe(200)
    expect(clampBubbleX(20, 390, 72)).toBe(72)
    expect(clampBubbleX(380, 390, 72)).toBe(318)
    expect(clampBubbleX(20, 100, 72)).toBe(50)
  })
})

describe('incomingChatSeq', () => {
  const chats = {
    you: { phrase: 'agree', seq: 2 },
    other: { phrase: 'liar', seq: 3 },
  } as const

  it('trả seq khi câu mới nhất là của người khác', () => {
    expect(incomingChatSeq({ chats, chatSeq: 3 }, 'you')).toBe(3)
  })

  it('không báo khi câu mới nhất là của mình hoặc đã hết giờ', () => {
    expect(incomingChatSeq({ chats, chatSeq: 2 }, 'you')).toBeNull()
    expect(incomingChatSeq({ chats, chatSeq: 4 }, 'you')).toBeNull()
  })
})
