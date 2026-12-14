import { type ReactNode, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../../components/Button'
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
  const [showQr, setShowQr] = useState(false)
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
          <>
            <Button variant="secondary" size="sm" onClick={() => setShowQr(true)}>
              QR
            </Button>
            <Button variant="secondary" size="sm" onClick={shareLink}>
              {share === 'copied' ? 'Đã chép' : 'Mời'}
            </Button>
          </>
        )}
      </div>
      {codeCopy === 'failed' && (
        <p className={styles.fallback}>
          Máy không cho chép tự động. Chạm giữ mã phòng để chép tay.
        </p>
      )}
      {share === 'failed' && <p className={styles.fallback}>{link}</p>}

      {showQr &&
        createPortal(
          <div
            className={styles.overlay}
            role="dialog"
            aria-modal="true"
            aria-label="Mã QR vào phòng"
            onClick={() => setShowQr(false)}
          >
            <div className={styles.qrCard}>
              <QrCode value={link} label={`Mã QR vào phòng ${code}`} />
              <p className={styles.qrCode}>{code}</p>
              <p className={styles.caption}>Quét bằng camera để vào phòng. Chạm để đóng.</p>
            </div>
          </div>,
          document.body,
        )}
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

function CheckIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}
