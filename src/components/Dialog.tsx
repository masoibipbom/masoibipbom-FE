import { type ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'
import styles from './Dialog.module.css'
import { usePresence, useOverlayMotion } from './motion'

type DialogProps = {
  readonly open: boolean
  readonly label: string
  readonly onClose: () => void
  readonly className?: string
  readonly children: ReactNode
}

export function Dialog({ open, label, onClose, className, children }: DialogProps) {
  const presence = usePresence(open)
  if (!presence.mounted) {
    return null
  }
  return createPortal(
    <DialogFrame
      label={label}
      className={className}
      closing={presence.closing}
      onClose={onClose}
      onExited={presence.exited}
    >
      {children}
    </DialogFrame>,
    document.body,
  )
}

type FrameProps = {
  readonly label: string
  readonly className: string | undefined
  readonly closing: boolean
  readonly onClose: () => void
  readonly onExited: () => void
  readonly children: ReactNode
}

function DialogFrame({ label, className, closing, onClose, onExited, children }: FrameProps) {
  const { overlay, panel } = useOverlayMotion(closing, onExited)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      ref={overlay}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      data-closing={closing}
      onClick={onClose}
    >
      <div
        ref={panel}
        className={[styles.panel, className].filter(Boolean).join(' ')}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}
