import type { RoleView } from '../../protocol/generated/RoleView'
import { cardArtUrl } from '../../scene/role-card'
import styles from './RoleArt.module.css'

export function RoleArt({ role }: { role: RoleView }) {
  return (
    <span className={styles.frame} aria-hidden>
      <img
        className={styles.art}
        src={cardArtUrl(role)}
        alt=""
        width={1024}
        height={1536}
        decoding="async"
        draggable={false}
      />
    </span>
  )
}
