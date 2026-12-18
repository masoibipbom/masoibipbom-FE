import { useState } from 'react'
import { Button } from '../../components/Button'
import { Collapse } from '../../components/Collapse'
import { ErrorText } from '../../components/Field'
import { Screen } from '../../components/Screen'
import { useSwipeToggle } from '../../components/swipe-toggle'
import { SoundToggle } from '../../audio/SoundToggle'
import { SettingsButton } from '../../app/SettingsButton'
import { FaceButton } from '../../faces/FaceButton'
import { countPlayers, roleSetupText, roleSetupWarning } from '../../lobby/settings'
import type { StateView } from '../../protocol/generated/StateView'
import { RoleLibraryButton } from '../roles/RoleLibraryButton'
import { PlayerList } from './PlayerList'
import { QuickChat } from './QuickChat'
import { SceneControls } from './SceneControls'
import { RolePicker } from './RolePicker'
import { RoomHeader } from './RoomHeader'
import { SettingsPanel } from './SettingsPanel'
import { useCommand } from './room-commands'
import styles from './Lobby.module.css'

export function Lobby({ view }: { view: StateView }) {
  const [expanded, setExpanded] = useState(false)
  const sheetSwipe = useSwipeToggle(expanded, setExpanded, 'up')
  const [picking, setPicking] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const start = useCommand()
  const leave = useCommand()
  const youAreHost = view.room.host_id === view.you.player_id
  const host = view.players.find((player) => player.is_host)
  const playerCount = countPlayers(view.players)
  const { settings, role_setup: roleSetup } = view.room
  const setupWarning = roleSetupWarning(roleSetup, settings.roles)

  return (
    <Screen align="stretch">
      <RoomHeader code={view.room.code}>
        <FaceButton code={view.room.code} youId={view.you.player_id} />
        <SoundToggle />
      </RoomHeader>

      <section className={styles.sheet} aria-label="Phòng chờ">
        <QuickChat view={view} hidden={expanded} />
        <SceneControls hidden={expanded}>
          <RoleLibraryButton />
          <SettingsButton />
        </SceneControls>
        <button type="button" className={styles.handle} aria-expanded={expanded} {...sheetSwipe}>
          <span className={styles.grip} />
          <span className={styles.summary}>
            <strong>
              {playerCount}/{settings.max_players} người chơi
            </strong>
            <span className={styles.roles}>{roleSetupText(roleSetup, settings.roles)}</span>
          </span>
          <span className={styles.toggle}>{expanded ? 'Thu gọn' : 'Chi tiết'}</span>
        </button>

        {setupWarning !== null && <p className={styles.warning}>{setupWarning}</p>}

        <Collapse open={expanded} shrink>
          <div className={styles.details}>
            <PlayerList players={view.players} youId={view.you.player_id} youAreHost={youAreHost} />
            <SettingsPanel
              settings={settings}
              roleSetup={roleSetup}
              editable={youAreHost}
              cheat={view.you.cheat}
            />
            {confirmLeave ? (
              <div className={styles.leave}>
                <span>Rời phòng này?</span>
                <Button variant="ghost" onClick={() => setConfirmLeave(false)}>
                  Thôi
                </Button>
                <Button
                  variant="danger"
                  busy={leave.pending}
                  onClick={() => void leave.send({ type: 'leave' })}
                >
                  Rời phòng
                </Button>
              </div>
            ) : (
              <Button variant="danger" onClick={() => setConfirmLeave(true)}>
                Rời phòng
              </Button>
            )}
            <ErrorText>{leave.error}</ErrorText>
          </div>
        </Collapse>

        <div className={styles.footer}>
          {youAreHost ? (
            <div className={styles.actions}>
              <Button variant="secondary" aria-haspopup="dialog" onClick={() => setPicking(true)}>
                Chọn vai
              </Button>
              <Button busy={start.pending} onClick={() => void start.send({ type: 'start_game' })}>
                Bắt đầu ván
              </Button>
            </div>
          ) : (
            <p className={styles.waiting}>Chờ {host?.nickname ?? 'chủ phòng'} bắt đầu ván…</p>
          )}
          <ErrorText>{start.error}</ErrorText>
        </div>
      </section>
      <RolePicker
        open={picking && youAreHost}
        settings={settings}
        roleSetup={roleSetup}
        onClose={() => setPicking(false)}
      />
    </Screen>
  )
}
