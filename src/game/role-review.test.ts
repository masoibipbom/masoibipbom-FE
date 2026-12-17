import { describe, expect, it } from 'vitest'
import type { PhaseKindView } from '../protocol/generated/PhaseKindView'
import type { RoleView } from '../protocol/generated/RoleView'
import type { RoomStatusView } from '../protocol/generated/RoomStatusView'
import type { StateView } from '../protocol/generated/StateView'
import { lobbyState } from '../test/fixtures'
import { knowsWolfTeam, reviewableRole } from './role-review'

type Options = {
  readonly kind: PhaseKindView
  readonly status?: RoomStatusView
  readonly role?: RoleView | null
  readonly alive?: boolean
}

function game({ kind, status = 'in_game', role = 'seer', alive = true }: Options): StateView {
  const base = lobbyState(30)
  return {
    ...base,
    room: { ...base.room, status },
    you: { ...base.you, role, alive },
    phase: { ...base.phase, kind },
  }
}

describe('reviewableRole', () => {
  it('cho xem lại vai từ đêm đến lúc bỏ phiếu', () => {
    const phases: PhaseKindView[] = ['night', 'dawn', 'discussion', 'vote']
    for (const kind of phases) {
      expect(reviewableRole(game({ kind }))).toBe('seer')
    }
  })

  it('không hiện ở phòng chờ, lúc xem vai và lúc hết ván', () => {
    expect(reviewableRole(game({ kind: 'lobby', status: 'lobby' }))).toBeNull()
    expect(reviewableRole(game({ kind: 'role_reveal' }))).toBeNull()
    expect(reviewableRole(game({ kind: 'game_over', status: 'game_over' }))).toBeNull()
    expect(reviewableRole(game({ kind: 'vote', status: 'game_over' }))).toBeNull()
  })

  it('người đứng ngoài không có vai thì không có nút', () => {
    expect(reviewableRole(game({ kind: 'night', role: null }))).toBeNull()
  })

  it('người đã chết vẫn xem lại được vai', () => {
    expect(reviewableRole(game({ kind: 'discussion', role: 'hunter', alive: false }))).toBe(
      'hunter',
    )
  })
})

describe('knowsWolfTeam', () => {
  it('Sói và Bán sói đã hóa thấy đồng đội, Bán sói chưa hóa thì không', () => {
    expect(knowsWolfTeam('werewolf', false)).toBe(true)
    expect(knowsWolfTeam('wolf_shaman', false)).toBe(true)
    expect(knowsWolfTeam('alpha_wolf', false)).toBe(true)
    expect(knowsWolfTeam('traitor', false)).toBe(false)
    expect(knowsWolfTeam('half_wolf', true)).toBe(true)
    expect(knowsWolfTeam('half_wolf', false)).toBe(false)
    expect(knowsWolfTeam('villager', false)).toBe(false)
  })
})
