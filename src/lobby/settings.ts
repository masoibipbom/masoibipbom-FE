import { type Camp, ROLE_GUIDE, isWolfRole } from '../game/role-guide'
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
  'alpha_wolf',
  'wolf_shaman',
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
  'priest',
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
  wolf_shaman: 'Sói Pháp Sư',
  alpha_wolf: 'Sói Đầu Đàn',
  priest: 'Mục Sư',
}

export type RoleGroup = {
  readonly camp: Camp
  readonly keys: readonly RoleKey[]
}

const CAMP_ORDER: readonly Camp[] = ['werewolves', 'village', 'solo']

export const ROLE_GROUPS: readonly RoleGroup[] = CAMP_ORDER.map((camp) => ({
  camp,
  keys: ROLE_ORDER.filter((key) => ROLE_GUIDE[key].camp === camp),
}))

export function enabledRoles(
  roles: SettingsView['roles'],
  keys: readonly RoleKey[] = ROLE_ORDER,
): readonly RoleKey[] {
  return keys.filter((key) => roles[key])
}

export function enabledWolfRoles(roles: SettingsView['roles']): readonly RoleKey[] {
  return enabledRoles(roles).filter(isWolfRole)
}

export function enabledSpecials(roles: SettingsView['roles']): readonly RoleKey[] {
  return enabledRoles(roles).filter((key) => !isWolfRole(key))
}

export function plainWolves(setup: RoleSetupView, roles: SettingsView['roles']): number {
  return Math.max(0, setup.wolves - enabledWolfRoles(roles).length)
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

export function roleSetupWarning(
  setup: RoleSetupView,
  roles: SettingsView['roles'],
): string | null {
  if (setup.valid) {
    return null
  }
  if (setup.wolves > setup.max_wolves) {
    return `Quá nhiều Sói: số người này tối đa ${setup.max_wolves} Sói.`
  }
  const wolfRoles = enabledWolfRoles(roles)
  if (wolfRoles.length > setup.wolves) {
    const names = wolfRoles.map((key) => ROLE_LABELS[key]).join(' và ')
    return `Bật ${names} thì cần ít nhất ${wolfRoles.length} Sói: tăng số Sói hoặc tắt bớt.`
  }
  return 'Bộ vai không chừa được Dân nào: bớt Sói hoặc vai đặc biệt.'
}

export function roleSetupText(setup: RoleSetupView, roles: SettingsView['roles']): string {
  const label = (key: RoleKey) => ROLE_LABELS[key]
  const wolfRoles = enabledWolfRoles(roles).map(label)
  const wolves =
    wolfRoles.length === 0
      ? `${setup.wolves} Sói`
      : `${setup.wolves} Sói (có ${wolfRoles.join(', ')})`
  const parts = [wolves, ...enabledSpecials(roles).map(label)]
  if (setup.valid) {
    parts.push(`${setup.villagers} Dân`)
  }
  return parts.join(' · ')
}

export function roleTallyText(setup: RoleSetupView, roles: SettingsView['roles']): string {
  return `${setup.wolves} Sói · ${enabledSpecials(roles).length} vai đặc biệt · ${setup.villagers} Dân`
}

export function seatsCovered(setup: RoleSetupView, roles: SettingsView['roles']): number {
  return setup.wolves + enabledSpecials(roles).length + setup.villagers
}
