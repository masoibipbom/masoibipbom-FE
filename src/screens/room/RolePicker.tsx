import { type ReactNode, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/Field'
import { useOverlayMotion, usePresence } from '../../components/motion'
import { Heading } from '../../components/Title'
import { ROLE_NAMES } from '../../game/labels'
import { CAMP_NAMES, type Camp } from '../../game/role-guide'
import {
  ROLE_GROUPS,
  ROLE_LABELS,
  type RoleKey,
  enabledRoles,
  enabledSpecials,
  enabledWolfRoles,
  roleSetupWarning,
  roleTallyText,
  seatsCovered,
  stepNumber,
  wolfLimit,
} from '../../lobby/settings'
import type { RoleSetupView } from '../../protocol/generated/RoleSetupView'
import type { RoleView } from '../../protocol/generated/RoleView'
import type { SettingsData } from '../../protocol/generated/SettingsData'
import type { SettingsView } from '../../protocol/generated/SettingsView'
import { RoleArt } from '../roles/RoleArt'
import { RoleDetail } from '../roles/RoleDetail'
import { useCommand } from './room-commands'
import styles from './RolePicker.module.css'

type SetupProps = {
  readonly settings: SettingsView
  readonly roleSetup: RoleSetupView
}

type RolePickerProps = SetupProps & {
  readonly open: boolean
  readonly onClose: () => void
}

export function RolePicker({ open, settings, roleSetup, onClose }: RolePickerProps) {
  const presence = usePresence(open)
  if (!presence.mounted) {
    return null
  }
  return createPortal(
    <RolePickerOverlay
      settings={settings}
      roleSetup={roleSetup}
      closing={presence.closing}
      onClose={onClose}
      onExited={presence.exited}
    />,
    document.body,
  )
}

type OverlayProps = SetupProps & {
  readonly closing: boolean
  readonly onClose: () => void
  readonly onExited: () => void
}

type PendingKey = RoleKey | 'wolves' | 'suggested'

function RolePickerOverlay({ settings, roleSetup, closing, onClose, onExited }: OverlayProps) {
  const { overlay, panel } = useOverlayMotion(closing, onExited)
  const { send, error } = useCommand()
  const [pending, setPending] = useState<ReadonlySet<PendingKey>>(new Set())
  const [detailRole, setDetailRole] = useState<RoleView>('werewolf')
  const [detailOpen, setDetailOpen] = useState(false)
  const customized = settings.roles_customized || settings.wolves_customized

  async function submit(key: PendingKey, data: SettingsData) {
    if (pending.has(key)) {
      return
    }
    setPending((current) => new Set(current).add(key))
    await send({ type: 'update_settings', data })
    setPending((current) => {
      const next = new Set(current)
      next.delete(key)
      return next
    })
  }

  function showDetail(role: RoleView) {
    setDetailRole(role)
    setDetailOpen(true)
  }

  return (
    <div
      ref={overlay}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Chọn vai"
      data-closing={closing}
      onClick={onClose}
    >
      <div ref={panel} className={styles.panel} onClick={(event) => event.stopPropagation()}>
        <header className={styles.header}>
          <Heading>Chọn vai</Heading>
          <p className={styles.hint}>Chạm lá để bật hoặc tắt, chạm i để xem luật.</p>
        </header>

        <div className={styles.scroll}>
          {ROLE_GROUPS.map(({ camp, keys }) => (
            <RoleSection
              key={camp}
              camp={camp}
              count={`Bật ${enabledRoles(settings.roles, keys).length}/${keys.length}`}
            >
              {camp === 'werewolves' && (
                <WolfTile
                  roleSetup={roleSetup}
                  special={enabledWolfRoles(settings.roles).length}
                  customized={settings.wolves_customized}
                  onChange={(wolves) => void submit('wolves', { wolves })}
                  onInfo={() => showDetail('werewolf')}
                />
              )}
              {keys.map((key) => (
                <RoleTile
                  key={key}
                  role={key}
                  on={settings.roles[key]}
                  busy={pending.has(key)}
                  onToggle={() => void submit(key, { roles: { [key]: !settings.roles[key] } })}
                  onInfo={() => showDetail(key)}
                />
              ))}
              {camp === 'village' && (
                <VillagerTile
                  villagers={roleSetup.villagers}
                  onInfo={() => showDetail('villager')}
                />
              )}
            </RoleSection>
          ))}
        </div>

        <footer className={styles.footer}>
          <Tally settings={settings} roleSetup={roleSetup} />
          <ErrorText>{error}</ErrorText>
          <div className={styles.actions}>
            <Button
              variant="secondary"
              disabled={!customized}
              onClick={() => void submit('suggested', { roles: 'suggested' })}
            >
              {customized ? 'Về gợi ý' : 'Đang gợi ý'}
            </Button>
            <Button onClick={onClose}>Xong</Button>
          </div>
        </footer>

        <RoleDetail role={detailRole} open={detailOpen} onClose={() => setDetailOpen(false)} />
      </div>
    </div>
  )
}

type RoleSectionProps = {
  readonly camp: Camp
  readonly count: string
  readonly children: ReactNode
}

function RoleSection({ camp, count, children }: RoleSectionProps) {
  const id = useId()
  return (
    <section className={styles.section} data-camp={camp} aria-labelledby={id}>
      <div className={styles.sectionHead}>
        <h3 id={id} className={styles.camp}>
          {CAMP_NAMES[camp]}
        </h3>
        <span className={styles.campCount}>{count}</span>
      </div>
      <ul className={styles.grid}>{children}</ul>
    </section>
  )
}

type RoleTileProps = {
  readonly role: RoleKey
  readonly on: boolean
  readonly busy: boolean
  readonly onToggle: () => void
  readonly onInfo: () => void
}

function RoleTile({ role, on, busy, onToggle, onInfo }: RoleTileProps) {
  const label = ROLE_LABELS[role]
  return (
    <li className={styles.tile} data-on={on} data-busy={busy}>
      <button
        type="button"
        role="switch"
        className={styles.toggle}
        aria-checked={on}
        aria-busy={busy}
        aria-label={label}
        onClick={onToggle}
      >
        <RoleArt role={role} />
        <span className={styles.name}>{label}</span>
        <span className={styles.seal} aria-hidden>
          <svg viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
      </button>
      <InfoButton label={label} onClick={onInfo} />
    </li>
  )
}

type WolfTileProps = {
  readonly roleSetup: RoleSetupView
  readonly special: number
  readonly customized: boolean
  readonly onChange: (wolves: number) => void
  readonly onInfo: () => void
}

function WolfTile({ roleSetup, special, customized, onChange, onInfo }: WolfTileProps) {
  const { wolves } = roleSetup
  const limit = wolfLimit(roleSetup)
  return (
    <li className={`${styles.tile} ${styles.wide} ${styles.wolves}`} data-on="true">
      <RoleArt role="werewolf" />
      <div className={styles.wideBody}>
        <span className={styles.wideName}>{ROLE_NAMES.werewolf}</span>
        <span className={styles.wideNote}>{customized ? 'Tự chọn' : 'Theo số người'}</span>
        {special > 0 && <span className={styles.wideNote}>Gồm {special} lá Sói đang bật</span>}
        <div className={styles.stepper}>
          <Button
            variant="secondary"
            size="sm"
            className={styles.step}
            aria-label="Giảm số Sói"
            disabled={wolves <= limit.min}
            onClick={() => onChange(stepNumber(wolves, limit, -1))}
          >
            −
          </Button>
          <output className={styles.number} aria-label="Số Sói">
            {wolves}
          </output>
          <Button
            variant="secondary"
            size="sm"
            className={styles.step}
            aria-label="Tăng số Sói"
            disabled={wolves >= limit.max}
            onClick={() => onChange(stepNumber(wolves, limit, 1))}
          >
            +
          </Button>
        </div>
      </div>
      <InfoButton label={ROLE_NAMES.werewolf} onClick={onInfo} />
    </li>
  )
}

function VillagerTile({ villagers, onInfo }: { villagers: number; onInfo: () => void }) {
  return (
    <li className={`${styles.tile} ${styles.wide}`} data-on={villagers > 0}>
      <RoleArt role="villager" />
      <div className={styles.wideBody}>
        <span className={styles.wideName}>{ROLE_NAMES.villager}</span>
        <span className={styles.wideNote}>Tự điền chỗ trống</span>
        <span className={styles.number}>{villagers}</span>
      </div>
      <InfoButton label={ROLE_NAMES.villager} onClick={onInfo} />
    </li>
  )
}

function InfoButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className={styles.info}
      aria-haspopup="dialog"
      aria-label={`Xem luật ${label}`}
      onClick={onClick}
    >
      <span aria-hidden>i</span>
    </button>
  )
}

function Tally({ settings, roleSetup }: SetupProps) {
  const warning = roleSetupWarning(roleSetup, settings.roles)
  const shares = [
    { kind: 'wolves', amount: roleSetup.wolves },
    { kind: 'specials', amount: enabledSpecials(settings.roles).length },
    { kind: 'villagers', amount: roleSetup.villagers },
  ]
  return (
    <div className={styles.tally}>
      <div className={styles.bar} aria-hidden>
        {shares.map(({ kind, amount }) => (
          <span key={kind} data-kind={kind} style={{ flexGrow: amount }} />
        ))}
      </div>
      <p className={styles.tallyText} role="status" data-warning={warning !== null}>
        {warning ?? (
          <>
            <strong>{roleTallyText(roleSetup, settings.roles)}</strong>
            <span>cho {seatsCovered(roleSetup, settings.roles)} người</span>
          </>
        )}
      </p>
    </div>
  )
}
