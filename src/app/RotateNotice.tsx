import { useSyncExternalStore } from 'react'
import { Mascot } from '../components/Mascot'
import { Heading } from '../components/Title'
import { phoneIsSideways, watchOrientation } from './orientation'
import styles from './RotateNotice.module.css'

export function RotateNotice() {
  const sideways = useSyncExternalStore(watchOrientation, phoneIsSideways)
  if (!sideways) {
    return null
  }
  return (
    <div className={styles.overlay} role="alert">
      <Mascot pose="rotate" />
      <div className={styles.text}>
        <Heading>Cầm dọc máy để chơi tiếp</Heading>
        <p className={styles.body}>Game chỉ chơi được ở màn hình dọc.</p>
      </div>
    </div>
  )
}
