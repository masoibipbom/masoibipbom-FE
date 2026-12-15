import { type KeyboardEvent, type PointerEvent, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../../../components/Button'
import { ROLE_NAMES } from '../../../game/labels'
import type { RoleView } from '../../../protocol/generated/RoleView'
import type { StateView } from '../../../protocol/generated/StateView'
import { RoleCard3D } from '../../../scene/RoleCard3D'
import { RoleFacts } from './PhasePanels'
import styles from './RoleReview.module.css'

const HOLD_KEYS = new Set([' ', 'Enter'])

type RoleReviewProps = {
  readonly view: StateView
  readonly role: RoleView
}

export function RoleReview({ view, role }: RoleReviewProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className={styles.toggle}
        aria-haspopup="dialog"
        aria-label="Xem lại vai"
        title="Xem lại vai"
        onClick={() => setOpen(true)}
      >
        <CardIcon />
      </Button>
      {open &&
        createPortal(
          <RoleReviewOverlay view={view} role={role} onClose={() => setOpen(false)} />,
          document.body,
        )}
    </>
  )
}

type OverlayProps = RoleReviewProps & {
  readonly onClose: () => void
}

function RoleReviewOverlay({ view, role, onClose }: OverlayProps) {
  const [held, setHeld] = useState(false)

  useEffect(() => {
    const cover = () => setHeld(false)
    window.addEventListener('blur', cover)
    document.addEventListener('visibilitychange', cover)
    return () => {
      window.removeEventListener('blur', cover)
      document.removeEventListener('visibilitychange', cover)
    }
  }, [])

  function press(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    setHeld(true)
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (HOLD_KEYS.has(event.key)) {
      event.preventDefault()
      setHeld(true)
    }
  }

  function keyUp(event: KeyboardEvent<HTMLButtonElement>) {
    if (HOLD_KEYS.has(event.key)) {
      setHeld(false)
    }
  }

  const release = () => setHeld(false)

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Xem lại vai"
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className={styles.hold}
          aria-label="Nhấn giữ để xem vai"
          aria-pressed={held}
          onPointerDown={press}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onKeyDown={keyDown}
          onKeyUp={keyUp}
          onBlur={release}
          onContextMenu={(event) => event.preventDefault()}
        >
          <RoleCard3D role={role} title={ROLE_NAMES[role]} revealed={held} />
        </button>
        <div className={styles.facts}>
          {held ? (
            <RoleFacts view={view} role={role} />
          ) : (
            <p className={styles.hint}>
              Che màn hình rồi nhấn giữ thẻ để xem vai. Buông tay là thẻ úp lại.
            </p>
          )}
        </div>
        <Button variant="secondary" size="sm" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </div>
  )
}

function CardIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <path d="M12 8.5l2.5 3.5-2.5 3.5-2.5-3.5z" />
    </svg>
  )
}
