import { useEffect, useState } from 'react'
import { Button } from '../components/Button'
import { InkReveal } from './InkReveal'
import { LOADING_TIPS, cycled, useSlideStep } from './tips'
import styles from './TipLoading.module.css'

export const LOADING_FADE_MS = 600

type TipLoadingProps = {
  readonly images?: readonly string[]
  readonly showTips?: boolean
  readonly framed?: boolean
  readonly percent: number
  readonly status: string
  readonly leaving?: boolean
  readonly fadeMs?: number
  readonly onExited?: () => void
  readonly onSkip?: () => void
}

export function TipLoading({
  images = [],
  showTips = true,
  framed = true,
  percent,
  status,
  leaving = false,
  fadeMs = LOADING_FADE_MS,
  onExited,
  onSkip,
}: TipLoadingProps) {
  const step = useSlideStep()
  const [tipOffset] = useState(() => Math.floor(Math.random() * LOADING_TIPS.length))
  const tip = cycled(LOADING_TIPS, tipOffset + step)
  const current = cycled(images, step)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [painted, setPainted] = useState<string | undefined>(undefined)
  const shown = still ? current : painted
  const drawing = !still && current !== painted ? current : undefined

  useEffect(() => {
    if (!leaving || !onExited) {
      return
    }
    const timer = window.setTimeout(onExited, fadeMs)
    return () => window.clearTimeout(timer)
  }, [leaving, onExited, fadeMs])

  return (
    <section
      className={styles.veil}
      data-leaving={leaving}
      style={{ transitionDuration: `${fadeMs}ms` }}
      aria-label="Đang tải"
      aria-busy={!leaving}
    >
      {images.length > 0 && (
        <div className={styles.slides} aria-hidden>
          {images.map((url) => (
            <img
              key={url}
              className={styles.slide}
              data-current={url === shown}
              src={url}
              alt=""
              decoding="async"
            />
          ))}
          {drawing && (
            <InkReveal
              key={`${drawing}-${step}`}
              src={drawing}
              seed={tipOffset * 131 + step}
              onDone={() => setPainted(drawing)}
            />
          )}
        </div>
      )}
      <div className={styles.panel} data-framed={framed}>
        {showTips && (
          <>
            <span className={styles.label}>Mẹo</span>
            <p key={step} className={styles.tip}>
              {tip}
            </p>
          </>
        )}
        <div
          className={styles.track}
          role="progressbar"
          aria-label="Tải dữ liệu trò chơi"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className={styles.fill} style={{ width: `${percent}%` }} />
        </div>
        <p className={styles.status} role="status">
          {status}
        </p>
        {onSkip && !leaving && (
          <div className={styles.skip}>
            <p className={styles.hint}>Mạng chậm? Vào trước, phần còn lại tải tiếp ở nền.</p>
            <Button variant="secondary" size="sm" onClick={onSkip}>
              Vào luôn
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
