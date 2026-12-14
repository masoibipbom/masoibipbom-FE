import type { PlayerView } from '../protocol/generated/PlayerView'

export const UNKNOWN_PLAYER = 'Không rõ'

export function bySeat(a: PlayerView, b: PlayerView): number {
  return a.seat - b.seat
}

export type PlayerDirectory = {
  name(id: string | null | undefined): string
  names(ids: readonly string[]): string
  seat(id: string): number
  get(id: string): PlayerView | undefined
}

export function playerDirectory(players: readonly PlayerView[]): PlayerDirectory {
  const byId = new Map(players.map((player) => [player.id, player]))
  const name = (id: string | null | undefined) =>
    id ? (byId.get(id)?.nickname ?? UNKNOWN_PLAYER) : UNKNOWN_PLAYER
  return {
    name,
    names: (ids) => ids.map(name).join(', '),
    seat: (id) => byId.get(id)?.seat ?? Number.MAX_SAFE_INTEGER,
    get: (id) => byId.get(id),
  }
}

export function formatClock(ms: number): string {
  const total = Math.ceil(Math.max(0, ms) / 1000)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
