import { useOverlayMotion } from '../../components/motion'
import { QrCode } from '../../components/QrCode'
import { Heading } from '../../components/Title'
import styles from './QrInvite.module.css'

type QrInviteProps = {
  readonly code: string
  readonly link: string
  readonly closing: boolean
  readonly onClose: () => void
  readonly onExited: () => void
}

const CORNERS = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'] as const

export function QrInvite({ code, link, closing, onClose, onExited }: QrInviteProps) {
  const { overlay, panel } = useOverlayMotion(closing, onExited)
  return (
    <div
      ref={overlay}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Mã QR vào phòng"
      data-closing={closing}
      onClick={onClose}
    >
      <div ref={panel} className={styles.card}>
        <MoonIcon />
        <Heading className={styles.heading}>Mời vào làng</Heading>
        <div className={styles.plate}>
          <QrCode value={link} label={`Mã QR vào phòng ${code}`} />
          {CORNERS.map((corner) => (
            <CornerFlourish key={corner} className={`${styles.corner} ${styles[corner] ?? ''}`} />
          ))}
        </div>
        <div className={styles.plaque}>
          <span className={styles.plaqueLabel}>Mã phòng</span>
          <span className={styles.code}>{code}</span>
        </div>
        <p className={styles.hint}>Quét bằng camera để vào phòng. Chạm để đóng.</p>
      </div>
    </div>
  )
}

function MoonIcon() {
  return (
    <svg className={styles.moon} viewBox="0 0 48 48" aria-hidden>
      <path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" />
      <circle className={styles.star} cx="40" cy="10" r="1.6" />
      <circle className={styles.star} cx="8" cy="14" r="1.2" />
      <circle className={styles.star} cx="44" cy="22" r="1" />
    </svg>
  )
}

function CornerFlourish({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden>
      <path d="M3 29V12a9 9 0 0 1 9-9h17" />
      <path d="M9 29V15a6 6 0 0 1 6-6h14" />
      <path className={styles.gem} d="M5 5l3 -2 3 2 -3 2z" />
    </svg>
  )
}
