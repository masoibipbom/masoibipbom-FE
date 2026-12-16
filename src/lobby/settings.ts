import type { ModeratorModeView } from '../protocol/generated/ModeratorModeView'
import type { PlayerView } from '../protocol/generated/PlayerView'
import type { RoleSetupView } from '../protocol/generated/RoleSetupView'
import type { RolesView } from '../protocol/generated/RolesView'
import type { SettingsView } from '../protocol/generated/SettingsView'

export type NumberSettingKey = 'max_players' | 'night_step_secs' | 'discussion_secs' | 'vote_secs'

export type NumberLimit = {
  readonly min: number
  readonly max: number
  readonly step: number
}

export const NUMBER_LIMITS: Record<NumberSettingKey, NumberLimit> = {
  max_players: { min: 5, max: 15, step: 1 },
  night_step_secs: { min: 10, max: 120, step: 5 },
  discussion_secs: { min: 30, max: 900, step: 30 },
  vote_secs: { min: 10, max: 120, step: 5 },
}

export type RoleKey = keyof RolesView

export const ROLE_ORDER: readonly RoleKey[] = [
  'seer',
  'guard',
  'witch',
  'hunter',
  'cupid',
  'half_wolf',
  'fool',
  'traitor',
  'bear_tamer',
  'elder',
  'piper',
  'beast_hunter',
  'headhunter',
  'detective',
]

export const ROLE_LABELS: Record<RoleKey, string> = {
  seer: 'Tiên tri',
  guard: 'Bảo vệ',
  witch: 'Phù thủy',
  hunter: 'Thợ săn',
  cupid: 'Cupid',
  half_wolf: 'Bán sói',
  fool: 'Gã hề',
  traitor: 'Kẻ phản bội',
  bear_tamer: 'Người nuôi gấu',
  elder: 'Già làng',
  piper: 'Kẻ thổi sáo',
  beast_hunter: 'Thợ săn quái thú',
  headhunter: 'Thợ săn người',
  detective: 'Thám tử',
}

export const MODERATOR_MODES: readonly ModeratorModeView[] = [
  'auto',
  'host_plays',
  'host_spectates',
]

export const MODERATOR_MODE_LABELS: Record<ModeratorModeView, string> = {
  auto: 'Máy làm quản trò',
  host_plays: 'Chủ phòng làm quản trò và chơi cùng',
  host_spectates: 'Chủ phòng làm quản trò, đứng ngoài',
}

export function stepNumber(value: number, limit: NumberLimit, direction: 1 | -1): number {
  const next = value + limit.step * direction
  return Math.min(limit.max, Math.max(limit.min, next))
}

export function formatSeconds(total: number): string {
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  if (minutes === 0) {
    return `${seconds} giây`
  }
  return seconds === 0 ? `${minutes} phút` : `${minutes} phút ${seconds} giây`
}

export function countPlayers(players: readonly PlayerView[]): number {
  return players.filter((player) => !player.is_spectator).length
}

export function wolfLimit(setup: RoleSetupView): NumberLimit {
  return { min: 1, max: setup.max_wolves, step: 1 }
}

export function roleSetupWarning(setup: RoleSetupView): string | null {
  if (setup.valid) {
    return null
  }
  if (setup.wolves > setup.max_wolves) {
    return `Quá nhiều Sói: số người này tối đa ${setup.max_wolves} Sói.`
  }
  return 'Bộ vai không chừa được Dân nào: bớt Sói hoặc vai đặc biệt.'
}

export function roleSetupText(setup: RoleSetupView, roles: SettingsView['roles']): string {
  const specials = ROLE_ORDER.filter((key) => roles[key]).map((key) => ROLE_LABELS[key])
  const parts = [`${setup.wolves} Sói`, ...specials]
  if (setup.valid) {
    parts.push(`${setup.villagers} Dân`)
  }
  return parts.join(' · ')
}
