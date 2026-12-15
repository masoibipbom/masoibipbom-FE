import type { YouView } from '../protocol/generated/YouView'

export const COUPLE_COLOR = 'var(--color-lovers)'
export const PACK_COLOR = 'var(--color-pack)'

export type Viewer = Pick<YouView, 'knowledge' | 'lover_id'>

export function nameColor(you: Viewer | undefined, playerId: string): string | undefined {
  const knowledge = you?.knowledge
  if (you?.lover_id === playerId || knowledge?.cupid_pair?.includes(playerId)) {
    return COUPLE_COLOR
  }
  return knowledge?.wolf_team.includes(playerId) ? PACK_COLOR : undefined
}
