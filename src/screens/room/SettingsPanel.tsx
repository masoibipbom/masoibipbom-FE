import { useId } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/Field'
import {
  MODERATOR_MODES,
  MODERATOR_MODE_LABELS,
  NUMBER_LIMITS,
  type NumberLimit,
  type NumberSettingKey,
  ROLE_LABELS,
  ROLE_ORDER,
  type RoleKey,
  formatSeconds,
  stepNumber,
  wolfLimit,
} from '../../lobby/settings'
import type { RoleSetupView } from '../../protocol/generated/RoleSetupView'
import type { SettingsData } from '../../protocol/generated/SettingsData'
import type { SettingsView } from '../../protocol/generated/SettingsView'
import { useCommand } from './room-commands'
import styles from './SettingsPanel.module.css'

type SettingsPanelProps = {
  readonly settings: SettingsView
  readonly roleSetup: RoleSetupView
  readonly editable: boolean
}

const NUMBER_ROWS: readonly { key: NumberSettingKey; label: string }[] = [
  { key: 'max_players', label: 'Số người tối đa' },
  { key: 'night_step_secs', label: 'Mỗi lượt ban đêm' },
  { key: 'discussion_secs', label: 'Thảo luận' },
  { key: 'vote_secs', label: 'Bỏ phiếu' },
]

export function SettingsPanel({ settings, roleSetup, editable }: SettingsPanelProps) {
  const { send, pending, error } = useCommand()
  const locked = !editable || pending

  function update(data: SettingsData) {
    void send({ type: 'update_settings', data })
  }

  function toggleRole(key: RoleKey) {
    update({ roles: { [key]: !settings.roles[key] } })
  }

  return (
    <div className={styles.panel}>
      <fieldset className={styles.group} disabled={locked}>
        <legend className={styles.legend}>Quản trò</legend>
        <div className={styles.choices}>
          {MODERATOR_MODES.map((mode) => (
            <Button
              key={mode}
              variant="secondary"
              size="sm"
              aria-pressed={mode === settings.moderator_mode}
              onClick={() => update({ moderator_mode: mode })}
            >
              {MODERATOR_MODE_LABELS[mode]}
            </Button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group} disabled={locked}>
        <legend className={styles.legend}>Sói và vai đặc biệt</legend>
        <Stepper
          label={settings.wolves_customized ? 'Số Sói' : 'Số Sói (tự động)'}
          value={roleSetup.wolves}
          text={`${roleSetup.wolves} Sói`}
          limit={wolfLimit(roleSetup)}
          editable={editable}
          onChange={(wolves) => update({ wolves })}
        />
        {ROLE_ORDER.map((key) => (
          <Switch
            key={key}
            label={ROLE_LABELS[key]}
            checked={settings.roles[key]}
            onChange={() => toggleRole(key)}
          />
        ))}
        {(settings.roles_customized || settings.wolves_customized) && editable && (
          <Button variant="ghost" onClick={() => update({ roles: 'suggested' })}>
            Dùng bộ vai gợi ý
          </Button>
        )}
      </fieldset>

      <fieldset className={styles.group} disabled={locked}>
        <legend className={styles.legend}>Thời gian và số người</legend>
        {NUMBER_ROWS.map(({ key, label }) => {
          const value = settings[key]
          const limit = NUMBER_LIMITS[key]
          return (
            <Stepper
              key={key}
              label={label}
              value={value}
              text={key === 'max_players' ? `${value} người` : formatSeconds(value)}
              limit={limit}
              editable={editable}
              onChange={(next) => update({ [key]: next })}
            />
          )
        })}
      </fieldset>

      <fieldset className={styles.group} disabled={locked}>
        <legend className={styles.legend}>Luật thêm</legend>
        <Switch
          label="Lộ vai khi chết"
          checked={settings.reveal_role_on_death}
          onChange={() => update({ reveal_role_on_death: !settings.reveal_role_on_death })}
        />
        <Switch
          label="Phù thủy vẫn thấy người bị cắn sau khi đã cứu"
          checked={settings.witch_sees_bite_after_save}
          onChange={() =>
            update({ witch_sees_bite_after_save: !settings.witch_sees_bite_after_save })
          }
        />
        <Switch
          label="Linh cảm của làng: sáng ra báo ai bị nghi nhất"
          checked={settings.announce_suspects}
          onChange={() => update({ announce_suspects: !settings.announce_suspects })}
        />
      </fieldset>

      <ErrorText>{error}</ErrorText>
    </div>
  )
}

type StepperProps = {
  readonly label: string
  readonly value: number
  readonly text: string
  readonly limit: NumberLimit
  readonly editable: boolean
  readonly onChange: (next: number) => void
}

function Stepper({ label, value, text, limit, editable, onChange }: StepperProps) {
  return (
    <div className={styles.row}>
      <span className={styles.rowLabel}>{label}</span>
      <span className={styles.stepper}>
        {editable && (
          <Button
            variant="secondary"
            size="sm"
            className={styles.step}
            aria-label={`Giảm ${label.toLowerCase()}`}
            disabled={value <= limit.min}
            onClick={() => onChange(stepNumber(value, limit, -1))}
          >
            −
          </Button>
        )}
        <span className={styles.value}>{text}</span>
        {editable && (
          <Button
            variant="secondary"
            size="sm"
            className={styles.step}
            aria-label={`Tăng ${label.toLowerCase()}`}
            disabled={value >= limit.max}
            onClick={() => onChange(stepNumber(value, limit, 1))}
          >
            +
          </Button>
        )}
      </span>
    </div>
  )
}

function Switch({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: () => void
}) {
  const id = useId()
  return (
    <div className={styles.row}>
      <label className={styles.rowLabel} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={styles.switch}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={onChange}
      />
    </div>
  )
}
