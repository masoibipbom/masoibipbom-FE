import type { PhaseView } from '../protocol/generated/PhaseView'
import type { WinnerView } from '../protocol/generated/WinnerView'
import { useFilm } from '../film/film-store'
import { useRoom } from '../store/room-store'

export type VictoryMood = WinnerView | 'none'

export function victoryMood(
  phase: Pick<PhaseView, 'kind' | 'result'> | undefined,
): VictoryMood | null {
  if (phase?.kind !== 'game_over' || !phase.result) {
    return null
  }
  return phase.result.winner ?? 'none'
}

export function useVictoryMood(): VictoryMood | null {
  const mood = useRoom((state) => (state.end === null ? victoryMood(state.view?.phase) : null))
  const filming = useFilm((state) => state.beats.length > 0)
  return filming ? null : mood
}
