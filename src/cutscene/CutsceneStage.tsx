import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { type Sound, SoundContext, useAudioEngine, useSound } from '../audio/sound-context'
import { SoundToggle } from '../audio/SoundToggle'
import { roomStore, useRoom } from '../store/room-store'
import {
  CAPTION_SECS,
  CUTSCENE_FADE_SECS,
  CUTSCENE_WATCHDOG_MS,
  cutsceneCaption,
  cutsceneUrl,
  shouldFadeOut,
} from './cutscenes'
import styles from './CutsceneStage.module.css'

function unlockVideo(element: HTMLVideoElement): void {
  element.muted = false
  if (!element.paused) {
    return
  }
  if (!element.getAttribute('src')) {
    element.src = cutsceneUrl('night_falls')
  }
  element.play().catch(() => undefined)
  element.pause()
}

export function CutsceneStage({ children }: { children: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null)
  const unlocked = useRef(false)
  const engine = useAudioEngine()
  const { soundOn, setSound: setAppSound } = useSound()
  const soundRef = useRef(soundOn)
  const current = useRoom((state) => state.cutscenes[0] ?? null)
  const seq = useRoom((state) => state.cutsceneSeq)
  const caption = useRoom((state) => {
    const id = state.cutscenes[0]
    return id === undefined ? null : cutsceneCaption(id, state.view?.phase ?? null)
  })
  const [startedSeq, setStartedSeq] = useState<number | null>(null)

  useEffect(() => {
    soundRef.current = soundOn
  }, [soundOn])

  useEffect(() => {
    engine.attachVideo(video.current)
    return () => engine.attachVideo(null)
  }, [engine])

  useEffect(() => {
    const onClick = () => {
      const element = video.current
      if (!element || !soundRef.current || unlocked.current) {
        return
      }
      unlocked.current = true
      unlockVideo(element)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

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
      setStartedSeq(seq)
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
      setAppSound(false)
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
  }, [current, seq, engine, setAppSound])

  const setSound = useCallback(
    (on: boolean) => {
      soundRef.current = on
      setAppSound(on)
      const element = video.current
      if (!element) {
        return
      }
      element.muted = !on
      if (on) {
        unlocked.current = true
        unlockVideo(element)
      }
    },
    [setAppSound],
  )

  const sound = useMemo<Sound>(() => ({ soundOn, setSound }), [soundOn, setSound])

  return (
    <SoundContext value={sound}>
      {children}
      {createPortal(
        <div
          className={current === null ? `${styles.stage} ${styles.idle}` : styles.stage}
          aria-hidden={current === null}
        >
          <video ref={video} className={styles.video} playsInline preload="auto" />
          {caption !== null && startedSeq === seq && (
            <p
              key={seq}
              className={styles.caption}
              style={{ animationDuration: `${CAPTION_SECS}s` }}
            >
              {caption}
            </p>
          )}
          {current !== null && (
            <div className={styles.sound}>
              <SoundToggle />
            </div>
          )}
        </div>,
        document.body,
      )}
    </SoundContext>
  )
}
