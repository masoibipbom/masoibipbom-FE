import { Button } from '../../../components/Button'
import { ErrorText } from '../../../components/Field'
import { HoldButton } from '../../../components/HoldButton'
import {
  END_GAME_HOLD_MS,
  EXTEND_SECONDS,
  canVoteResume,
  moderatorControls,
} from '../../../game/moderator'
import { playerDirectory } from '../../../game/players'
import type { StateView } from '../../../protocol/generated/StateView'
import { useCommand } from '../room-commands'
import styles from './ControlPanels.module.css'

export function PausePanel({ view }: { view: StateView }) {
  const resume = useCommand()
  const paused = view.room.paused
  if (paused === null) {
    return null
  }
  const directory = playerDirectory(view.players)
  const controls = moderatorControls(view)
  const voteable = canVoteResume(view)
  const youVoted = paused.resume_votes.includes(view.you.player_id)
  const connected = view.players.filter((player) => player.connected).length

  return (
    <div className={styles.pause} role="status">
      <strong>{paused.by_moderator ? 'Quản trò đã tạm dừng ván' : 'Ván đang tạm dừng'}</strong>
      {paused.disconnected.length > 0 && (
        <p className={styles.note}>Mất kết nối: {directory.names(paused.disconnected)}</p>
      )}
      {controls.resume && (
        <Button
          size="sm"
          busy={resume.pending}
          onClick={() => void resume.send({ type: 'mod_resume' })}
        >
          Chơi tiếp
        </Button>
      )}
      {voteable && (
        <>
          <p className={styles.note}>
            Chủ phòng đang mất kết nối. Quá nửa số người đang kết nối đồng ý thì ván chạy tiếp.
          </p>
          <Button
            size="sm"
            aria-pressed={youVoted}
            busy={resume.pending}
            onClick={() => void resume.send({ type: 'vote_resume' })}
          >
            {youVoted ? 'Đã đồng ý chơi tiếp' : 'Đồng ý chơi tiếp'}
          </Button>
          <p className={styles.note}>
            {paused.resume_votes.length}/{connected} người đồng ý
          </p>
        </>
      )}
      <ErrorText>{resume.error}</ErrorText>
    </div>
  )
}

export function HostControls({ view }: { view: StateView }) {
  const command = useCommand()
  const controls = moderatorControls(view)
  if (!controls.skip && !controls.extend && !controls.pause && !controls.end) {
    return null
  }

  return (
    <div className={styles.host} aria-label="Quyền quản trò">
      <div className={styles.row}>
        {controls.skip && (
          <Button
            variant="secondary"
            size="sm"
            disabled={command.pending}
            onClick={() => void command.send({ type: 'mod_skip' })}
          >
            Bỏ qua
          </Button>
        )}
        {controls.extend && (
          <Button
            variant="secondary"
            size="sm"
            disabled={command.pending}
            onClick={() =>
              void command.send({ type: 'mod_extend', data: { seconds: EXTEND_SECONDS } })
            }
          >
            +{EXTEND_SECONDS} giây
          </Button>
        )}
        {controls.pause && (
          <Button
            variant="secondary"
            size="sm"
            disabled={command.pending}
            onClick={() => void command.send({ type: 'mod_pause' })}
          >
            Tạm dừng
          </Button>
        )}
      </div>
      {controls.end && (
        <div className={styles.row}>
          <HoldButton
            durationMs={END_GAME_HOLD_MS}
            busy={command.pending}
            holdingLabel={(seconds) => `Giữ thêm ${seconds} giây…`}
            onComplete={() => void command.send({ type: 'end_game' })}
          >
            Giữ 5 giây để kết thúc ván
          </HoldButton>
        </div>
      )}
      <ErrorText>{command.error}</ErrorText>
    </div>
  )
}
