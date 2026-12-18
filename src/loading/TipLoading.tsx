import { useEffect, useState } from 'react'
import { Button } from '../components/Button'
import {
  LOADING_TIPS,
  SLIDE_FADE_MS,
  SLIDE_MS,
  SLIDE_ZOOM,
  inOrder,
  shuffledOrder,
  slideState,
  useSlideStep,
} from './tips'
import styles from './TipLoading.module.css'

export const LOADING_FADE_MS = 600

type TipLoadingProps = {
  readonly images?: readonly string[]
  readonly tips?: readonly string[]
  readonly pairedTips?: boolean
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
  tips = LOADING_TIPS,
  pairedTips = false,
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
  const [order] = useState(() => {
    const imageOrder = shuffledOrder(images.length)
    return { images: imageOrder, tips: pairedTips ? imageOrder : shuffledOrder(tips.length) }
  })
  const tip = inOrder(tips, order.tips, step)
  const current = inOrder(images, order.images, step)
  const previous = step > 0 ? inOrder(images, order.images, step - 1) : undefined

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
        <div
          className={styles.slides}
          style={{
            '--slide-fade': `${SLIDE_FADE_MS}ms`,
            '--slide-zoom': `${SLIDE_MS + SLIDE_FADE_MS}ms`,
            '--slide-scale': SLIDE_ZOOM,
          }}
          aria-hidden
        >
          {images.map((url) => (
            <img
              key={url}
              className={styles.slide}
              data-state={slideState(url, current, previous)}
              src={url}
              alt=""
              decoding="async"
            />
          ))}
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
