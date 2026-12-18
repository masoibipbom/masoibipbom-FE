import { useState } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/Field'
import { ROLE_NAMES } from '../../game/labels'
import { enabledRoles, plainWolves } from '../../lobby/settings'
import type { CheatView } from '../../protocol/generated/CheatView'
import type { RoleSetupView } from '../../protocol/generated/RoleSetupView'
import type { RoleView } from '../../protocol/generated/RoleView'
import type { RolesView } from '../../protocol/generated/RolesView'
import { RoleArt } from '../roles/RoleArt'
import { RoleDetail } from '../roles/RoleDetail'
import { useCommand } from './room-commands'
import styles from './RoleStrip.module.css'

type RoleStripProps = {
  readonly roles: RolesView
  readonly roleSetup: RoleSetupView
  readonly cheat?: CheatView | null
}

export function RoleStrip({ roles, roleSetup, cheat = null }: RoleStripProps) {
  const [role, setRole] = useState<RoleView>('werewolf')
  const [open, setOpen] = useState(false)
  const wolves = plainWolves(roleSetup, roles)
  const picked = cheat?.picked_role ?? null

  function show(next: RoleView) {
    setRole(next)
    setOpen(true)
  }

  return (
    <>
      <ul className={styles.strip}>
        {wolves > 0 && (
          <Thumb role="werewolf" count={wolves} picked={picked === 'werewolf'} onShow={show} />
        )}
        {enabledRoles(roles).map((key) => (
          <Thumb key={key} role={key} picked={picked === key} onShow={show} />
        ))}
        {roleSetup.villagers > 0 && (
          <Thumb
            role="villager"
            count={roleSetup.villagers}
            picked={picked === 'villager'}
            onShow={show}
          />
        )}
      </ul>
      <RoleDetail
        role={role}
        open={open}
        action={cheat === null ? null : <PickRole role={role} picked={picked} />}
        onClose={() => setOpen(false)}
      />
    </>
  )
}

function PickRole({ role, picked }: { role: RoleView; picked: RoleView | null }) {
  const { send, pending, error } = useCommand()
  const mine = picked === role
  return (
    <div className={styles.pick}>
      <Button
        variant="secondary"
        size="sm"
        busy={pending}
        onClick={() => void send({ type: 'pick_role', data: { role: mine ? null : role } })}
      >
        {mine ? 'Bỏ chọn' : 'Lấy vai này'}
      </Button>
      <ErrorText>{error}</ErrorText>
    </div>
  )
}

type ThumbProps = {
  readonly role: RoleView
  readonly count?: number
  readonly picked: boolean
  readonly onShow: (role: RoleView) => void
}

function Thumb({ role, count, picked, onShow }: ThumbProps) {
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
        {picked && <span className={styles.picked} aria-hidden />}
      </button>
    </li>
  )
}
