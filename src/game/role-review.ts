import type { PhaseKindView } from '../protocol/generated/PhaseKindView'
import type { RoleView } from '../protocol/generated/RoleView'
import type { StateView } from '../protocol/generated/StateView'
import { isWolfRole } from './role-guide'

const REVIEW_PHASES: ReadonlySet<PhaseKindView> = new Set(['night', 'dawn', 'discussion', 'vote'])

export function reviewableRole(view: StateView): RoleView | null {
  if (view.room.status !== 'in_game' || !REVIEW_PHASES.has(view.phase.kind)) {
    return null
  }
  return view.you.role
}

export function knowsWolfTeam(role: RoleView, turned: boolean): boolean {
  return isWolfRole(role) || (role === 'half_wolf' && turned)
}
