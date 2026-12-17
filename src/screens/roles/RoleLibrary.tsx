import { useState } from 'react'
import { ROLE_NAMES } from '../../game/labels'
import { CAMP_NAMES, GUIDE_ROLES, ROLE_GUIDE } from '../../game/role-guide'
import type { RoleView } from '../../protocol/generated/RoleView'
import { cardArtUrl } from '../../scene/role-card'
import { RoleDetail } from './RoleDetail'
import styles from './RoleLibrary.module.css'

export function RoleLibrary({ notice = null }: { notice?: string | null }) {
  const [role, setRole] = useState<RoleView>('werewolf')
  const [open, setOpen] = useState(false)

  function show(next: RoleView) {
    setRole(next)
    setOpen(true)
  }

  return (
    <>
      <ul className={styles.grid}>
        {GUIDE_ROLES.map((item) => (
          <li key={item}>
            <button
              type="button"
              className={styles.card}
              aria-haspopup="dialog"
              aria-label={`${ROLE_NAMES[item]}, ${CAMP_NAMES[ROLE_GUIDE[item].camp]}`}
              onClick={() => show(item)}
            >
              <img
                src={cardArtUrl(item)}
                alt=""
                width={1024}
                height={1536}
                decoding="async"
                onError={(event) => {
                  event.currentTarget.style.visibility = 'hidden'
                }}
              />
              <span className={styles.name}>{ROLE_NAMES[item]}</span>
            </button>
          </li>
        ))}
      </ul>
      <RoleDetail role={role} open={open} notice={notice} onClose={() => setOpen(false)} />
    </>
  )
}
