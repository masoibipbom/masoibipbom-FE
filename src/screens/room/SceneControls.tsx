import gsap from 'gsap'
import { Button } from '../../components/Button'
import { wrapAngle } from '../../scene/camera-path'
import { cameraSpin, RESET_SECS } from '../../scene/camera-spin'
import { cameraView, DEFAULT_ZOOM } from '../../scene/camera-view'
import styles from './SceneControls.module.css'
import { useSceneGestures } from './use-scene-gestures'

function resetView(): void {
  gsap.killTweensOf(cameraSpin)
  gsap.killTweensOf(cameraView)
  cameraSpin.velocity = 0
  cameraSpin.angle = wrapAngle(cameraSpin.angle)
  gsap.to(cameraSpin, { angle: 0, duration: RESET_SECS, ease: 'power2.inOut' })
  gsap.to(cameraView, { zoom: DEFAULT_ZOOM, tilt: 0, duration: RESET_SECS, ease: 'power2.inOut' })
}

export function SceneControls({ hidden }: { hidden: boolean }) {
  useSceneGestures()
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

function ResetIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M4 12a8 8 0 1 0 2.5-5.8" />
      <path d="M4 4v4h4" />
    </svg>
  )
}
