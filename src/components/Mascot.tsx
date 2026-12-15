import type { MascotPose } from '../lobby/messages'
import styles from './Mascot.module.css'

export function Mascot({ pose }: { pose: MascotPose }) {
  return (
    <img className={styles.mascot} src={`/mascot/${pose}.webp`} alt="" width={768} height={768} />
  )
}
