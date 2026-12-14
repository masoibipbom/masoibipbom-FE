import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { createAudioEngine } from '../audio/audio-engine'
import { sfxKindFor } from '../audio/sounds'
import { isDaytime } from '../scene/day-cycle'
import { roomStore, useRoom } from '../store/room-store'
import {
  CUTSCENE_FADE_SECS,
  CUTSCENE_IDS,
  CUTSCENE_WATCHDOG_MS,
  cutsceneUrl,
  shouldFadeOut,
} from './cutscenes'
import { type CutsceneSound, CutsceneSoundContext } from './cutscene-sound'
import { SoundToggle } from './SoundToggle'
import styles from './CutsceneStage.module.css'

export function CutsceneStage({ children }: { children: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null)
  const soundRef = useRef(false)
  const [soundOn, setSoundOn] = useState(false)
  const current = useRoom((state) => state.cutscenes[0] ?? null)
  const seq = useRoom((state) => state.cutsceneSeq)
  const daytime = useRoom((state) => isDaytime(state.view?.phase.kind))
  const [engine] = useState(createAudioEngine)

  useEffect(() => () => engine.dispose(), [engine])

  useEffect(() => {
    engine.attachVideo(video.current)
  }, [engine])

  useEffect(() => {
    engine.setMusic(daytime ? 'day' : 'night', current !== null)
  }, [engine, daytime, current])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) {
        return
      }
      const button = target.closest('button')
      if (button === null || button.disabled) {
        return
      }
      engine.playSfx(sfxKindFor(button.dataset.variant))
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [engine])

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
    let fading = false
    const fadeIn = () => {
      element.toggleAttribute('data-faded', false)
    }
    const fadeNearEnd = () => {
      if (fading || !shouldFadeOut(element.currentTime, element.duration, CUTSCENE_FADE_SECS)) {
        return
      }
      fading = true
      element.toggleAttribute('data-faded', true)
      engine.setVideoLevel(0, CUTSCENE_FADE_SECS)
    }
    element.toggleAttribute('data-faded', true)
    engine.setVideoLevel(1, 0)
    element.src = cutsceneUrl(current)
    element.muted = !soundRef.current
    element.addEventListener('playing', fadeIn)
    element.addEventListener('timeupdate', fadeNearEnd)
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
      element.removeEventListener('playing', fadeIn)
      element.removeEventListener('timeupdate', fadeNearEnd)
      element.removeEventListener('ended', finish)
      element.removeEventListener('error', finish)
      element.pause()
    }
  }, [current, seq, engine])

  const setSound = useCallback(
    (on: boolean) => {
      soundRef.current = on
      setSoundOn(on)
      engine.setEnabled(on)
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
    },
    [engine],
  )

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
