import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../../components/Button'
import { useOverlayMotion, usePresence } from '../../components/motion'
import { ROLE_NAMES } from '../../game/labels'
import { CAMP_NAMES, GUIDE_ROLES, ROLE_GUIDE } from '../../game/role-guide'
import type { RoleView } from '../../protocol/generated/RoleView'
import { RoleCard3D } from '../../scene/RoleCard3D'
import { cardArtUrl } from '../../scene/role-card'
import styles from './RoleLibrary.module.css'

const FLIP_DELAY_MS = 250

export function RoleLibrary({ notice = null }: { notice?: string | null }) {
  const [role, setRole] = useState<RoleView>('werewolf')
  const [open, setOpen] = useState(false)
  const presence = usePresence(open)

  function show(next: RoleView) {
    setRole(next)
    setOpen(true)
  }

  return (
    <>
      <ul className={styles.grid}>
        {GUIDE_ROLES.map((item) => (
          <li key={item}>
            <button
              type="button"
              className={styles.card}
              aria-haspopup="dialog"
              aria-label={`${ROLE_NAMES[item]}, ${CAMP_NAMES[ROLE_GUIDE[item].camp]}`}
              onClick={() => show(item)}
            >
              <img src={cardArtUrl(item)} alt="" width={1024} height={1536} decoding="async" />
              <span className={styles.name}>{ROLE_NAMES[item]}</span>
            </button>
          </li>
        ))}
      </ul>
      {presence.mounted &&
        createPortal(
          <RoleDetail
            role={role}
            notice={notice}
            closing={presence.closing}
            onClose={() => setOpen(false)}
            onExited={presence.exited}
          />,
          document.body,
        )}
    </>
  )
}

type RoleDetailProps = {
  readonly role: RoleView
  readonly notice: string | null
  readonly closing: boolean
  readonly onClose: () => void
  readonly onExited: () => void
}

function RoleDetail({ role, notice, closing, onClose, onExited }: RoleDetailProps) {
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
          <RoleCard3D
            role={role}
            title={name}
            revealed={revealed}
            onFlip={() => setRevealed((value) => !value)}
          />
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
