import { EmberCanvas } from './EmberCanvas'
import { useNightTheme } from './night-theme'
import styles from './NightBackdrop.module.css'

export function NightBackdrop() {
  useNightTheme(true)

  return (
    <div className={styles.backdrop} aria-hidden>
      <div className={styles.art} />
      <EmberCanvas className={styles.embers} />
    </div>
  )
}
