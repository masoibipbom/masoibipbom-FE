import type { KnowledgeView } from '../protocol/generated/KnowledgeView'
import { ROLE_NAMES } from './labels'
import type { PlayerDirectory } from './players'

type WolfRoles = KnowledgeView['wolf_roles']

export function packNames(
  ids: readonly string[],
  wolfRoles: WolfRoles,
  directory: PlayerDirectory,
): string {
  return ids
    .map((id) => {
      const role = wolfRoles[id]
      return role === undefined ? directory.name(id) : `${directory.name(id)} (${ROLE_NAMES[role]})`
    })
    .join(', ')
}

export function biterNames(
  ids: readonly string[],
  wolfRoles: WolfRoles,
  directory: PlayerDirectory,
): string {
  return ids
    .map((id) =>
      wolfRoles[id] === 'alpha_wolf' ? `${directory.name(id)} (x2)` : directory.name(id),
    )
    .join(', ')
}
