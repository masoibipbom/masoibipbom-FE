import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { roomStore, useRoom } from '../store/room-store'
import { CUTSCENE_IDS, CUTSCENE_WATCHDOG_MS, cutsceneUrl } from './cutscenes'
import { type CutsceneSound, CutsceneSoundContext } from './cutscene-sound'
import { SoundToggle } from './SoundToggle'
import styles from './CutsceneStage.module.css'

export function CutsceneStage({ children }: { children: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null)
  const soundRef = useRef(false)
  const [soundOn, setSoundOn] = useState(false)
  const current = useRoom((state) => state.cutscenes[0] ?? null)
  const seq = useRoom((state) => state.cutsceneSeq)

  useEffect(() => {
    const element = video.current
    if (!element || current === null) {
      return
    }
    let finished = false
    const finish = () => {
      if (finished) {
        return
      }
      finished = true
      roomStore.getState().shiftCutscene()
    }
    element.src = cutsceneUrl(current)
    element.muted = !soundRef.current
    element.addEventListener('ended', finish)
    element.addEventListener('error', finish)
    const watchdog = window.setTimeout(finish, CUTSCENE_WATCHDOG_MS)
    element.play().catch(() => {
      if (finished) {
        return
      }
      if (element.muted) {
        finish()
        return
      }
      soundRef.current = false
      setSoundOn(false)
      element.muted = true
      element.play().catch(finish)
    })
    return () => {
      finished = true
      window.clearTimeout(watchdog)
      element.removeEventListener('ended', finish)
      element.removeEventListener('error', finish)
      element.pause()
    }
  }, [current, seq])

  const setSound = useCallback((on: boolean) => {
    soundRef.current = on
    setSoundOn(on)
    const element = video.current
    if (!element) {
      return
    }
    element.muted = !on
    if (on && element.paused) {
      if (!element.getAttribute('src')) {
        element.src = cutsceneUrl('night_falls')
      }
      element.play().catch(() => undefined)
      element.pause()
    }
  }, [])

  const sound = useMemo<CutsceneSound>(() => ({ soundOn, setSound }), [soundOn, setSound])

  return (
    <CutsceneSoundContext value={sound}>
      {children}
      {createPortal(
        <div
          className={current === null ? `${styles.stage} ${styles.idle}` : styles.stage}
          aria-hidden={current === null}
        >
          <video ref={video} className={styles.video} playsInline preload="auto" />
          {current !== null && (
            <div className={styles.sound}>
              <SoundToggle />
            </div>
          )}
          <div className={styles.preload} aria-hidden>
            {CUTSCENE_IDS.map((id) => (
              <video key={id} src={cutsceneUrl(id)} preload="auto" muted playsInline />
            ))}
          </div>
        </div>,
        document.body,
      )}
    </CutsceneSoundContext>
  )
}
