import { useStore } from 'zustand'
import { Button } from '../../components/Button'
import { ZOOM_STEPS } from '../../scene/camera-path'
import { cameraZoom, changeZoom } from '../../scene/camera-zoom'
import styles from './SceneZoom.module.css'

export function SceneZoom() {
  const level = useStore(cameraZoom, (state) => state.level)
  return (
    <div className={styles.edge}>
      <div className={styles.column} role="group" aria-label="Thu phóng cảnh làng">
        <Button
          variant="secondary"
          size="sm"
          className={styles.button}
          aria-label="Phóng to"
          title="Phóng to"
          disabled={level === 0}
          onClick={() => changeZoom(-1)}
        >
          <ZoomIcon plus />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className={styles.button}
          aria-label="Thu nhỏ"
          title="Thu nhỏ"
          disabled={level === ZOOM_STEPS.length - 1}
          onClick={() => changeZoom(1)}
        >
          <ZoomIcon plus={false} />
        </Button>
      </div>
    </div>
  )
}

function ZoomIcon({ plus }: { plus: boolean }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M5 12h14" />
      {plus && <path d="M12 5v14" />}
    </svg>
  )
}
