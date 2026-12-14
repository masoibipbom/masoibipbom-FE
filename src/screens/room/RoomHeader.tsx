import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../../components/Button'
import { QrCode } from '../../components/QrCode'
import { joinLink } from '../../lobby/validation'
import styles from './RoomHeader.module.css'

type ShareState = 'idle' | 'copied' | 'failed'

export function RoomHeader({ code }: { code: string }) {
  const [showQr, setShowQr] = useState(false)
  const [share, setShare] = useState<ShareState>('idle')
  const link = joinLink(window.location.origin, code)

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
        <span className={styles.code}>{code}</span>
      </div>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => setShowQr(true)}>
          QR
        </Button>
        <Button variant="secondary" onClick={shareLink}>
          {share === 'copied' ? 'Đã chép' : 'Mời'}
        </Button>
      </div>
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
