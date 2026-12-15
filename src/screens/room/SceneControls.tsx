import gsap from 'gsap'
import { useStore } from 'zustand'
import { Button } from '../../components/Button'
import { wrapAngle, ZOOM_STEPS } from '../../scene/camera-path'
import { cameraSpin, RESET_SECS } from '../../scene/camera-spin'
import { cameraZoom, changeZoom } from '../../scene/camera-zoom'
import styles from './SceneControls.module.css'
import { useSceneSpin } from './use-scene-spin'

function resetView(): void {
  gsap.killTweensOf(cameraSpin)
  cameraSpin.velocity = 0
  cameraSpin.angle = wrapAngle(cameraSpin.angle)
  gsap.to(cameraSpin, { angle: 0, duration: RESET_SECS, ease: 'power2.inOut' })
}

export function SceneControls({ hidden }: { hidden: boolean }) {
  const level = useStore(cameraZoom, (state) => state.level)
  useSceneSpin()
  return (
    <div className={styles.edge}>
      <div
        className={styles.column}
        role="group"
        aria-label="Góc nhìn cảnh làng"
        data-hidden={hidden}
        inert={hidden}
      >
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
        <Button
          variant="secondary"
          size="sm"
          className={styles.button}
          aria-label="Về góc nhìn gốc"
          title="Về góc nhìn gốc"
          onClick={resetView}
        >
          <ResetIcon />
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

function ResetIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M4 12a8 8 0 1 0 2.5-5.8" />
      <path d="M4 4v4h4" />
    </svg>
  )
}
