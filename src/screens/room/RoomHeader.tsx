import { type ReactNode, useEffect, useId, useState } from 'react'
import { Button } from '../../components/Button'
import { Collapse } from '../../components/Collapse'
import { useSwipeToggle } from '../../components/swipe-toggle'
import { QrCode } from '../../components/QrCode'
import { joinLink } from '../../lobby/validation'
import styles from './RoomHeader.module.css'

type ShareState = 'idle' | 'copied' | 'failed'

type RoomHeaderProps = {
  readonly code: string
  readonly invite?: boolean
  readonly children?: ReactNode
}

export function RoomHeader({ code, invite = true, children }: RoomHeaderProps) {
  const [open, setOpen] = useState(true)
  const headerSwipe = useSwipeToggle(open, setOpen, 'down')
  const contentId = useId()
  const [share, setShare] = useState<ShareState>('idle')
  const [codeCopy, setCodeCopy] = useState<ShareState>('idle')
  const link = joinLink(window.location.origin, code)

  useEffect(() => {
    if (codeCopy !== 'copied') {
      return
    }
    const timer = window.setTimeout(() => setCodeCopy('idle'), 2000)
    return () => window.clearTimeout(timer)
  }, [codeCopy])

  useEffect(() => {
    if (share !== 'copied') {
      return
    }
    const timer = window.setTimeout(() => setShare('idle'), 2000)
    return () => window.clearTimeout(timer)
  }, [share])

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCodeCopy('copied')
    } catch {
      setCodeCopy('failed')
    }
  }

  async function shareLink() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Ma Sói Bịp Bợm', text: `Vào phòng ${code}`, url: link })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
      }
    }
    try {
      await navigator.clipboard.writeText(link)
      setShare('copied')
    } catch {
      setShare('failed')
    }
  }

  return (
    <header className={styles.header}>
      <Collapse open={open} id={contentId}>
        <div className={invite ? `${styles.content} ${styles.withQr}` : styles.content}>
          <div className={styles.codeBlock}>
            <span className={styles.caption}>Mã phòng</span>
            <span className={styles.codeRow}>
              <span className={styles.code}>{code}</span>
              <button
                type="button"
                className={codeCopy === 'copied' ? `${styles.copy} ${styles.copied}` : styles.copy}
                aria-label={codeCopy === 'copied' ? 'Đã chép mã phòng' : `Chép mã phòng ${code}`}
                onClick={copyCode}
              >
                {codeCopy === 'copied' ? <CheckIcon /> : <CopyIcon />}
              </button>
            </span>
          </div>
          <div className={styles.actions}>
            {children}
            {invite && (
              <Button
                variant="secondary"
                size="sm"
                className={share === 'copied' ? `${styles.invite} ${styles.copied}` : styles.invite}
                aria-label={share === 'copied' ? 'Đã chép link mời' : 'Mời bạn vào phòng'}
                title="Mời bạn vào phòng"
                onClick={shareLink}
              >
                {share === 'copied' ? <CheckIcon /> : <InviteIcon />}
              </Button>
            )}
          </div>
          {invite && (
            <div className={styles.qr}>
              <QrCode value={link} label={`Mã QR vào phòng ${code}`} />
            </div>
          )}
          {codeCopy === 'failed' && (
            <p className={styles.fallback}>
              Máy không cho chép tự động. Chạm giữ mã phòng để chép tay.
            </p>
          )}
          {share === 'failed' && <p className={styles.fallback}>{link}</p>}
        </div>
      </Collapse>
      <button
        type="button"
        className={open ? styles.handle : `${styles.handle} ${styles.closed}`}
        aria-expanded={open}
        aria-controls={contentId}
        aria-label={open ? 'Thu bảng mã phòng lên' : `Mở bảng mã phòng ${code}`}
        {...headerSwipe}
      >
        {!open && (
          <span className={styles.summary}>
            <span className={styles.caption}>Mã phòng</span>
            <span className={styles.shortCode}>{code}</span>
          </span>
        )}
        <span className={styles.grip} />
        <span className={styles.toggle}>{open ? 'Thu lên' : 'Mở xuống'}</span>
      </button>
    </header>
  )
}

function CopyIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </svg>
  )
}

function InviteIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <circle cx="9.5" cy="8" r="3.5" />
      <path d="M3 19.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <path d="M19 7.5v6" />
      <path d="M16 10.5h6" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}
