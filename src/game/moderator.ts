import type { StateView } from '../protocol/generated/StateView'

export const EXTEND_SECONDS = 30
export const END_GAME_HOLD_MS = 5_000

export type ModeratorControls = {
  readonly skip: boolean
  readonly extend: boolean
  readonly pause: boolean
  readonly resume: boolean
  readonly end: boolean
}

const NONE: ModeratorControls = {
  skip: false,
  extend: false,
  pause: false,
  resume: false,
  end: false,
}

export function moderatorControls(view: StateView): ModeratorControls {
  if (view.room.status !== 'in_game' || view.room.host_id !== view.you.player_id) {
    return NONE
  }
  const paused = view.room.paused
  const timed = view.phase.deadline_at !== null
  if (view.room.settings.moderator_mode === 'auto') {
    const talk = view.phase.kind === 'discussion' || view.phase.kind === 'vote'
    return {
      skip: talk && paused === null,
      extend: talk && timed,
      pause: false,
      resume: paused !== null,
      end: true,
    }
  }
  return {
    skip: paused === null,
    extend: timed,
    pause: paused === null || !paused.by_moderator,
    resume: paused !== null,
    end: true,
  }
}

export function canVoteResume(view: StateView): boolean {
  if (view.room.status !== 'in_game' || view.room.paused === null) {
    return false
  }
  const host = view.players.find((player) => player.id === view.room.host_id)
  return host !== undefined && !host.connected && host.id !== view.you.player_id
}
