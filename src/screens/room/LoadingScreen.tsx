import { useEffect, useState } from 'react'
import { Button } from '../../components/Button'
import { Panel, Screen } from '../../components/Screen'
import { Heading } from '../../components/Title'
import { SKIP_AFTER_MS, progressRatio } from '../../loading/preload'
import { useRoomPreload } from '../../loading/preload-store'
import styles from './LoadingScreen.module.css'

type LoadingScreenProps = {
  readonly code: string
  readonly assetsReady: boolean
  readonly onSkip: () => void
}

export function LoadingScreen({ code, assetsReady, onSkip }: LoadingScreenProps) {
  const done = useRoomPreload((state) => state.done)
  const total = useRoomPreload((state) => state.total)
  const [canSkip, setCanSkip] = useState(false)
  const percent = assetsReady ? 100 : Math.round(progressRatio({ done, total }) * 100)

  useEffect(() => {
    const timer = window.setTimeout(() => setCanSkip(true), SKIP_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <Screen>
      <Panel className={styles.panel}>
        <svg className={styles.moon} viewBox="0 0 48 48" aria-hidden>
          <path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" />
          <circle className={styles.star} cx="40" cy="10" r="1.6" />
          <circle className={styles.star} cx="8" cy="14" r="1.2" />
          <circle className={styles.star} cx="44" cy="22" r="1" />
        </svg>
        <Heading className={styles.heading}>Làng đang lên đèn</Heading>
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
          {assetsReady
            ? `Đang vào phòng ${code}…`
            : total === 0
              ? 'Đang chuẩn bị…'
              : `Đang tải hình ảnh, âm thanh và video ${done}/${total}`}
        </p>
        {!assetsReady && canSkip && (
          <div className={styles.skip}>
            <p className={styles.hint}>Mạng chậm? Vào trước, phần còn lại tải tiếp ở nền.</p>
            <Button variant="secondary" size="sm" onClick={onSkip}>
              Vào luôn
            </Button>
          </div>
        )}
      </Panel>
    </Screen>
  )
}
