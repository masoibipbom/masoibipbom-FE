import type { KnowledgeView } from '../protocol/generated/KnowledgeView'
import type { PlayerView } from '../protocol/generated/PlayerView'
import type { StateView } from '../protocol/generated/StateView'

export const HOST_ID = '019b1a2e-7c4d-7f00-9a1b-3c2d4e5f6a7b'

export const NO_KNOWLEDGE: KnowledgeView = {
  seer_results: [],
  detective_results: [],
  wolf_team: [],
  wolf_roles: {},
  hexed: null,
  witch: null,
  guard_last_target: null,
  cupid_pair: null,
  elder_bitten: null,
  charmed: [],
  hunter_target: null,
  trap_target: null,
  trap_outcome: null,
  headhunter: null,
  holy_water_target: null,
}

export function lobbyState(version: number, serverTime = '2026-12-14T13:00:00.000Z'): StateView {
  return {
    version,
    server_time: serverTime,
    room: {
      code: '482915',
      status: 'lobby',
      host_id: HOST_ID,
      settings: {
        max_players: 15,
        moderator_mode: 'auto',
        roles: {
          seer: true,
          guard: true,
          witch: false,
          hunter: false,
          cupid: false,
          half_wolf: false,
          fool: false,
          traitor: false,
          bear_tamer: false,
          elder: false,
          piper: false,
          beast_hunter: false,
          headhunter: false,
          detective: false,
          wolf_shaman: false,
          alpha_wolf: false,
          priest: false,
        },
        roles_customized: false,
        wolves_customized: false,
        night_step_secs: 25,
        discussion_secs: 180,
        vote_secs: 30,
        reveal_role_on_death: false,
        witch_sees_bite_after_save: true,
        announce_suspects: true,
        secret_mode: false,
        secret_pool: { shuffle_names: true, fake_names: true, spin: true, lone_alpha: true },
      },
      role_setup: { wolves: 1, max_wolves: 2, villagers: 2, valid: true },
      paused: null,
    },
    players: [
      {
        id: HOST_ID,
        nickname: 'An',
        real_nickname: null,
        seat: 0,
        connected: true,
        alive: true,
        is_host: true,
        is_spectator: false,
        role: null,
        turned: false,
        face: null,
      },
    ],
    you: {
      player_id: HOST_ID,
      role: null,
      turned: false,
      alive: true,
      lover_id: null,
      knowledge: null,
      cheat: null,
    },
    phase: {
      kind: 'lobby',
      night: null,
      step: null,
      deadline_at: null,
      cutscene_until: null,
      last_deaths: [],
      holy_water_deaths: [],
      suspects: [],
      votes: null,
      result: null,
      bear_growl: false,
      powers_lost: false,
    },
    prompt: null,
    moderator: null,
  }
}

export function discussionState(
  serverTime: string,
  deadlineAt: string,
  paused: boolean,
): StateView {
  const base = lobbyState(10, serverTime)
  return {
    ...base,
    room: {
      ...base.room,
      status: 'in_game',
      paused: paused ? { disconnected: [HOST_ID], resume_votes: [], by_moderator: false } : null,
    },
    phase: { ...base.phase, kind: 'discussion', deadline_at: deadlineAt },
  }
}

export function lobbyPlayer(seat: number, overrides: Partial<PlayerView> = {}): PlayerView {
  return {
    id: `player-${seat}`,
    nickname: `Người ${seat + 1}`,
    real_nickname: null,
    seat,
    connected: true,
    alive: true,
    is_host: false,
    is_spectator: false,
    role: null,
    turned: false,
    face: null,
    ...overrides,
  }
}
