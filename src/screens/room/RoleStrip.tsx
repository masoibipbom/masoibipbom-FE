import { useState } from 'react'
import { ROLE_NAMES } from '../../game/labels'
import { enabledRoles, plainWolves } from '../../lobby/settings'
import type { RoleSetupView } from '../../protocol/generated/RoleSetupView'
import type { RoleView } from '../../protocol/generated/RoleView'
import type { RolesView } from '../../protocol/generated/RolesView'
import { RoleArt } from '../roles/RoleArt'
import { RoleDetail } from '../roles/RoleDetail'
import styles from './RoleStrip.module.css'

type RoleStripProps = {
  readonly roles: RolesView
  readonly roleSetup: RoleSetupView
}

export function RoleStrip({ roles, roleSetup }: RoleStripProps) {
  const [role, setRole] = useState<RoleView>('werewolf')
  const [open, setOpen] = useState(false)
  const wolves = plainWolves(roleSetup, roles)

  function show(next: RoleView) {
    setRole(next)
    setOpen(true)
  }

  return (
    <>
      <ul className={styles.strip}>
        {wolves > 0 && <Thumb role="werewolf" count={wolves} onShow={show} />}
        {enabledRoles(roles).map((key) => (
          <Thumb key={key} role={key} onShow={show} />
        ))}
        {roleSetup.villagers > 0 && (
          <Thumb role="villager" count={roleSetup.villagers} onShow={show} />
        )}
      </ul>
      <RoleDetail role={role} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

type ThumbProps = {
  readonly role: RoleView
  readonly count?: number
  readonly onShow: (role: RoleView) => void
}

function Thumb({ role, count, onShow }: ThumbProps) {
  const name = count === undefined ? ROLE_NAMES[role] : `${count} ${ROLE_NAMES[role]}`
  return (
    <li>
      <button
        type="button"
        className={styles.thumb}
        aria-haspopup="dialog"
        aria-label={`${name}, xem luật`}
        title={name}
        onClick={() => onShow(role)}
      >
        <RoleArt role={role} />
        {count !== undefined && <span className={styles.count}>{count}</span>}
      </button>
    </li>
  )
}
