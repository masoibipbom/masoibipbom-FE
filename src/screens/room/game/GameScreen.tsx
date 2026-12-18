import { useState } from 'react'
import { Button } from '../../../components/Button'
import { Collapse } from '../../../components/Collapse'
import { Screen } from '../../../components/Screen'
import { useSwipeToggle } from '../../../components/swipe-toggle'
import { SoundToggle } from '../../../audio/SoundToggle'
import { SettingsButton } from '../../../app/SettingsButton'
import { phaseTitle } from '../../../game/labels'
import { formatClock } from '../../../game/players'
import { awaitsAction } from '../../../game/prompt'
import { reviewableRole } from '../../../game/role-review'
import { useNow } from '../../../game/use-now'
import type { StateView } from '../../../protocol/generated/StateView'
import { phaseClock } from '../../../store/clock'
import { useRoom } from '../../../store/room-store'
import { RoleLibraryButton } from '../../roles/RoleLibraryButton'
import { QuickChat } from '../QuickChat'
import { SceneControls } from '../SceneControls'
import { RoomHeader } from '../RoomHeader'
import { HostControls, PausePanel } from './ControlPanels'
import { GamePlayerList, ModeratorBoard, YouPanel } from './GameDetails'
import {
  CharmedNotice,
  DawnPanel,
  DiscussionPanel,
  ElderNotice,
  GameOverPanel,
  HeadhunterNotice,
  LoverNotice,
  TurnedNotice,
  NightPanel,
  PowersLostNotice,
  RoleReveal,
  TrapNotice,
} from './PhasePanels'
import { RoleReview } from './RoleReview'
import { VotePanel } from './VotePanel'
import styles from './GameScreen.module.css'

const CLOCK_TICK_MS = 250

function PhaseClock({ view }: { view: StateView }) {
  const offset = useRoom((state) => state.clockOffsetMs)
  const now = useNow(CLOCK_TICK_MS)
  const clock = phaseClock(view, offset, now)
  if (clock === null) {
    return null
  }
  const prefix =
    view.room.paused !== null ? 'Tạm dừng · ' : clock.waitingCutscene ? 'Chờ video · ' : ''
  return (
    <span className={styles.clock}>
      {prefix}
      <span className={styles.time}>{formatClock(clock.remainingMs)}</span>
    </span>
  )
}

function PhaseBody({ view }: { view: StateView }) {
  switch (view.phase.kind) {
    case 'role_reveal':
      return <RoleReveal view={view} />
    case 'night':
      return <NightPanel view={view} />
    case 'dawn':
      return <DawnPanel view={view} />
    case 'discussion':
      return <DiscussionPanel view={view} />
    case 'vote':
      return <VotePanel view={view} />
    case 'game_over':
      return <GameOverPanel view={view} />
    case 'lobby':
      return null
  }
}

export function GameScreen({ view }: { view: StateView }) {
  const [open, setOpen] = useState(true)
  const sheetSwipe = useSwipeToggle(open, setOpen, 'up')
  const [expanded, setExpanded] = useState(false)
  const { kind, night, step } = view.phase
  const reviewRole = reviewableRole(view)
  const cheating = view.you.cheat !== null

  return (
    <Screen align="stretch">
      <RoomHeader code={view.room.code} invite={false}>
        {reviewRole !== null && <RoleReview view={view} role={reviewRole} />}
        <SoundToggle />
      </RoomHeader>

      <section
        className={open ? styles.sheet : `${styles.sheet} ${styles.collapsed}`}
        aria-label="Trong ván"
        data-phase={kind}
      >
        <QuickChat view={view} hidden={open} />
        <SceneControls hidden={open}>
          <RoleLibraryButton
            notice={awaitsAction(view.prompt) ? 'Ván đang chờ bạn thao tác.' : null}
          />
          <SettingsButton />
        </SceneControls>
        <button
          type="button"
          className={styles.handle}
          aria-expanded={open}
          aria-controls="game-sheet-content"
          {...sheetSwipe}
        >
          <span className={styles.grip} />
          <span className={styles.summary}>
            <strong>{phaseTitle(kind, night, step)}</strong>
            <PhaseClock view={view} />
          </span>
          <span className={styles.toggle}>
            {open ? 'Thu xuống' : 'Mở lên'}
            {!open && awaitsAction(view.prompt) && (
              <span className={styles.badge}>Cần thao tác</span>
            )}
          </span>
        </button>

        <Collapse open={open} id="game-sheet-content" shrink>
          <div className={styles.content}>
            <PausePanel view={view} />
            <LoverNotice view={view} />
            <TurnedNotice view={view} />
            <ElderNotice view={view} />
            <CharmedNotice view={view} />
            <TrapNotice view={view} />
            <HeadhunterNotice view={view} />
            <PowersLostNotice view={view} />
            <PhaseBody view={view} />
            {!cheating && <ModeratorBoard view={view} />}
            <HostControls view={view} />
            <Button
              variant="secondary"
              size="sm"
              aria-expanded={expanded}
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? 'Ẩn chi tiết' : 'Xem chi tiết'}
            </Button>
            <Collapse open={expanded}>
              <div className={styles.details}>
                <YouPanel view={view} />
                <GamePlayerList view={view} />
                {cheating && <ModeratorBoard view={view} title="Ghi chú thêm" />}
              </div>
            </Collapse>
          </div>
        </Collapse>
      </section>
    </Screen>
  )
}
