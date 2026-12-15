import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../../components/Button'
import { useOverlayMotion, usePresence } from '../../components/motion'
import { Heading } from '../../components/Title'
import { BookIcon } from './BookIcon'
import { RoleLibrary } from './RoleLibrary'
import styles from './RoleLibrary.module.css'

type RoleLibraryButtonProps = {
  readonly notice?: string | null
}

export function RoleLibraryButton({ notice = null }: RoleLibraryButtonProps) {
  const [open, setOpen] = useState(false)
  const presence = usePresence(open)
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className={styles.toggle}
        aria-haspopup="dialog"
        aria-label="Thư viện vai trò"
        title="Thư viện vai trò"
        onClick={() => setOpen(true)}
      >
        <BookIcon />
      </Button>
      {presence.mounted &&
        createPortal(
          <RoleLibraryOverlay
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

type OverlayProps = {
  readonly notice: string | null
  readonly closing: boolean
  readonly onClose: () => void
  readonly onExited: () => void
}

function RoleLibraryOverlay({ notice, closing, onClose, onExited }: OverlayProps) {
  const { overlay, panel } = useOverlayMotion(closing, onExited)
  return (
    <div
      ref={overlay}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Thư viện vai trò"
      data-closing={closing}
      onClick={onClose}
    >
      <div ref={panel} className={styles.panel} onClick={(event) => event.stopPropagation()}>
        {notice !== null && (
          <p className={styles.notice} role="status">
            {notice}
          </p>
        )}
        <Heading>Thư viện vai trò</Heading>
        <RoleLibrary notice={notice} />
        <Button variant="secondary" size="sm" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </div>
  )
}
