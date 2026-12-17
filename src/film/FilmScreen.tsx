import { useEffect } from 'react'
import { SoundToggle } from '../audio/SoundToggle'
import { SettingsButton } from '../app/SettingsButton'
import { Button } from '../components/Button'
import { Screen } from '../components/Screen'
import { useSceneGestures } from '../screens/room/use-scene-gestures'
import type { FilmBeat } from './build-film'
import { nextBeat, stopFilm, useFilm } from './film-store'
import styles from './FilmScreen.module.css'

export function FilmScreen({ beat }: { beat: FilmBeat }) {
  const index = useFilm((state) => state.index)
  const total = useFilm((state) => state.beats.length)
  useSceneGestures()

  useEffect(() => {
    const timer = window.setTimeout(nextBeat, beat.ms)
    return () => window.clearTimeout(timer)
  }, [beat])

  return (
    <Screen align="stretch">
      <header className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.kicker}>Cuốn phim sự thật</span>
          <h2 className={styles.chapter}>{beat.chapter}</h2>
        </div>
        <div className={styles.toggles}>
          <SoundToggle />
          <SettingsButton />
        </div>
      </header>

      <section className={styles.sheet} aria-label="Cuốn phim sự thật">
        <p key={index} className={styles.caption} role="status">
          {beat.caption}
        </p>
        <div className={styles.footer}>
          <progress
            className={styles.progress}
            max={total}
            value={index + 1}
            aria-label="Tiến độ phim"
          />
          <Button variant="secondary" size="sm" onClick={stopFilm}>
            Bỏ qua
          </Button>
        </div>
      </section>
    </Screen>
  )
}
