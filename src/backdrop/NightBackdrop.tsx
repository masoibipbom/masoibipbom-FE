import { useEffect } from 'react'
import { EmberCanvas } from './EmberCanvas'
import styles from './NightBackdrop.module.css'

export function NightBackdrop() {
  useEffect(() => {
    const root = document.documentElement
    root.dataset.backdrop = 'night'
    return () => {
      delete root.dataset.backdrop
    }
  }, [])

  return (
    <div className={styles.backdrop} aria-hidden>
      <div className={styles.art} />
      <EmberCanvas className={styles.embers} />
    </div>
  )
}
