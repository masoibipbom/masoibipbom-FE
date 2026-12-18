import { useEffect } from 'react'
import { TitleStage } from '../backdrop/TitleStage'
import { COVER_FADE_MS } from './cover'
import styles from './CoverScreen.module.css'

type CoverScreenProps = {
  readonly closing: boolean
  readonly onEnter: () => void
  readonly onExited: () => void
}

export function CoverScreen({ closing, onEnter, onExited }: CoverScreenProps) {
  useEffect(() => {
    if (!closing) {
      return
    }
    const timer = window.setTimeout(onExited, COVER_FADE_MS)
    return () => window.clearTimeout(timer)
  }, [closing, onExited])

  return (
    <section
      className={styles.cover}
      data-closing={closing}
      style={{ transitionDuration: `${COVER_FADE_MS}ms` }}
      aria-label="Bìa trò chơi"
    >
      <TitleStage titleClassName={styles.title}>
        <span className={styles.hint}>Chạm để vào làng</span>
      </TitleStage>
      <button
        type="button"
        className={styles.enter}
        disabled={closing}
        aria-label="Chạm để vào làng"
        onClick={onEnter}
      />
    </section>
  )
}
