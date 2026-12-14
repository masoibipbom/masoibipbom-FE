import { describe, expect, it } from 'vitest'
import type { ModeratorModeView } from '../protocol/generated/ModeratorModeView'
import type { PausedView } from '../protocol/generated/PausedView'
import type { PhaseKindView } from '../protocol/generated/PhaseKindView'
import type { StateView } from '../protocol/generated/StateView'
import { HOST_ID, lobbyPlayer, lobbyState } from '../test/fixtures'
import { canVoteResume, moderatorControls } from './moderator'

type Options = {
  readonly mode?: ModeratorModeView
  readonly kind?: PhaseKindView
  readonly paused?: PausedView | null
  readonly you?: string
  readonly hostConnected?: boolean
}

function game({
  mode = 'auto',
  kind = 'discussion',
  paused = null,
  you = HOST_ID,
  hostConnected = true,
}: Options): StateView {
  const base = lobbyState(20)
  const host = base.players[0]
  return {
    ...base,
    room: {
      ...base.room,
      status: 'in_game',
      paused,
      settings: { ...base.room.settings, moderator_mode: mode },
    },
    players: [
      ...(host ? [{ ...host, connected: hostConnected }] : []),
      lobbyPlayer(1),
      lobbyPlayer(2),
    ],
    you: { ...base.you, player_id: you },
    phase: { ...base.phase, kind, deadline_at: '2026-12-14T13:01:00.000Z' },
  }
}

const DISCONNECT: PausedView = { disconnected: ['player-1'], resume_votes: [], by_moderator: false }
const BY_MOD: PausedView = { disconnected: [], resume_votes: [], by_moderator: true }

describe('moderatorControls', () => {
  it('người không phải chủ phòng không có nút nào', () => {
    expect(moderatorControls(game({ you: 'player-1' }))).toEqual({
      skip: false,
      extend: false,
      pause: false,
      resume: false,
      end: false,
    })
  })

  it('máy làm quản trò: chỉ bỏ qua và gia hạn ở thảo luận, bỏ phiếu; không có tạm dừng', () => {
    expect(moderatorControls(game({ kind: 'discussion' }))).toMatchObject({
      skip: true,
      extend: true,
      pause: false,
      end: true,
    })
    expect(moderatorControls(game({ kind: 'night' }))).toMatchObject({
      skip: false,
      extend: false,
      pause: false,
      end: true,
    })
  })

  it('quản trò người có đủ lệnh ở mọi pha', () => {
    expect(moderatorControls(game({ mode: 'host_plays', kind: 'night' }))).toEqual({
      skip: true,
      extend: true,
      pause: true,
      resume: false,
      end: true,
    })
  })

  it('đang tạm dừng: có chơi tiếp, không bỏ qua; tạm dừng bởi quản trò thì không tạm dừng lần nữa', () => {
    expect(moderatorControls(game({ mode: 'host_spectates', paused: DISCONNECT }))).toMatchObject({
      skip: false,
      pause: true,
      resume: true,
    })
    expect(moderatorControls(game({ mode: 'host_spectates', paused: BY_MOD }))).toMatchObject({
      pause: false,
      resume: true,
    })
    expect(moderatorControls(game({ paused: DISCONNECT }))).toMatchObject({
      skip: false,
      resume: true,
    })
  })

  it('hết ván thì không còn nút quản trò', () => {
    const over = game({})
    expect(moderatorControls({ ...over, room: { ...over.room, status: 'game_over' } }).end).toBe(
      false,
    )
  })
})

describe('canVoteResume', () => {
  it('chỉ khi ván tạm dừng và chủ phòng đang rớt mạng', () => {
    expect(canVoteResume(game({ you: 'player-1', paused: DISCONNECT }))).toBe(false)
    expect(canVoteResume(game({ you: 'player-1', paused: DISCONNECT, hostConnected: false }))).toBe(
      true,
    )
    expect(canVoteResume(game({ you: 'player-1', hostConnected: false }))).toBe(false)
  })
})
