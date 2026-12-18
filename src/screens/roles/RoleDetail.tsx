import { type ReactNode, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../../components/Button'
import { useOverlayMotion, usePresence } from '../../components/motion'
import { ROLE_NAMES } from '../../game/labels'
import { CAMP_NAMES, ROLE_GUIDE } from '../../game/role-guide'
import type { RoleView } from '../../protocol/generated/RoleView'
import { LazyRoleCard3D } from '../../scene/LazyRoleCard3D'
import styles from './RoleLibrary.module.css'

const FLIP_DELAY_MS = 250

type RoleDetailProps = {
  readonly role: RoleView
  readonly open: boolean
  readonly notice?: string | null
  readonly action?: ReactNode
  readonly onClose: () => void
}

export function RoleDetail({ role, open, notice = null, action = null, onClose }: RoleDetailProps) {
  const presence = usePresence(open)
  if (!presence.mounted) {
    return null
  }
  return createPortal(
    <RoleDetailOverlay
      role={role}
      notice={notice}
      action={action}
      closing={presence.closing}
      onClose={onClose}
      onExited={presence.exited}
    />,
    document.body,
  )
}

type RoleDetailOverlayProps = {
  readonly role: RoleView
  readonly notice: string | null
  readonly action: ReactNode
  readonly closing: boolean
  readonly onClose: () => void
  readonly onExited: () => void
}

function RoleDetailOverlay({
  role,
  notice,
  action,
  closing,
  onClose,
  onExited,
}: RoleDetailOverlayProps) {
  const [revealed, setRevealed] = useState(false)
  const { overlay, panel } = useOverlayMotion(closing, onExited)
  const guide = ROLE_GUIDE[role]
  const name = ROLE_NAMES[role]

  useEffect(() => {
    const timer = window.setTimeout(() => setRevealed(true), FLIP_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div
      ref={overlay}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={`Vai ${name}`}
      data-closing={closing}
      onClick={onClose}
    >
      <div ref={panel} className={styles.detail} onClick={(event) => event.stopPropagation()}>
        <Button
          variant="secondary"
          size="sm"
          className={styles.close}
          data-icon
          aria-label="Đóng"
          title="Đóng"
          onClick={onClose}
        >
          <CloseIcon />
        </Button>
        <div className={styles.scroll}>
          {notice !== null && (
            <p className={styles.notice} role="status">
              {notice}
            </p>
          )}
          <LazyRoleCard3D
            role={role}
            title={name}
            revealed={revealed}
            onFlip={() => setRevealed((value) => !value)}
          />
          {action}
          <p className={styles.camp} data-camp={guide.camp}>
            {CAMP_NAMES[guide.camp]}
          </p>
          <dl className={styles.facts}>
            <dt>Thắng khi</dt>
            <dd>{guide.win}</dd>
            <dt>Ban đêm</dt>
            <dd>{guide.night}</dd>
          </dl>
          <ul className={styles.notes}>
            {guide.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function CloseIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}
