import { useState } from 'react'
import { Button } from '../../../components/Button'
import { ErrorText } from '../../../components/Field'
import { Portrait } from '../../../components/Portrait'
import { ALIGNMENT_TEXT, sameSideText } from '../../../game/labels'
import { biterNames } from '../../../game/pack'
import { playerDirectory } from '../../../game/players'
import {
  EMPTY_SELECTION,
  PROMPT_COPY,
  type Selection,
  type TargetAction,
  blockedTargets,
  promptCommand,
  selectionLimit,
  toggleTarget,
  withoutGoneTargets,
  wolvesOn as wolvesChoosing,
} from '../../../game/prompt'
import type { PromptView } from '../../../protocol/generated/PromptView'
import type { StateView } from '../../../protocol/generated/StateView'
import { useCommand } from '../room-commands'
import { KnownName } from './KnownName'
import styles from './TargetPrompt.module.css'

type TargetPromptProps = {
  readonly view: StateView
  readonly prompt: PromptView
  readonly action: TargetAction
}

export function TargetPrompt({ view, prompt, action }: TargetPromptProps) {
  const [selection, setSelection] = useState<Selection>(EMPTY_SELECTION)
  const { send, pending, error } = useCommand()
  const directory = playerDirectory(view.players)
  const copy = PROMPT_COPY[action]
  const biteCount = action === 'wolf_choose' ? (prompt.bite_count ?? 1) : 1
  const limit = selectionLimit(action, prompt.charm_count, biteCount)
  const youId = view.you.player_id
  const knowledge = view.you.knowledge
  const witch = action === 'witch_act' ? (knowledge?.witch ?? null) : null
  const wolfChoices = action === 'wolf_choose' ? (prompt.wolf_choices ?? {}) : null
  const secondChoices = action === 'wolf_choose' ? (prompt.wolf_second_choices ?? {}) : {}
  const canChange = action === 'wolf_choose'
  const locked = prompt.submitted && !canChange
  const charmed = action === 'piper_charm' ? (knowledge?.charmed ?? []) : []
  const blocked = blockedTargets(action, youId, knowledge, biteCount)
  const command = promptCommand(action, withoutGoneTargets(selection, prompt.targets), limit)
  const aimed = action === 'hunter_aim' ? (knowledge?.hunter_target ?? null) : null
  const trapped = action === 'beast_hunter_trap' ? (knowledge?.trap_target ?? null) : null
  const hexed = wolfChoices === null ? null : (knowledge?.hexed ?? null)
  const wolfRoles = knowledge?.wolf_roles ?? {}
  const poisonLocked = witch !== null && witch.poison_used
  const bitten = prompt.bitten_id ?? null

  const wolvesOn = (target: string) =>
    wolfChoices === null
      ? []
      : [...wolvesChoosing(target, wolfChoices, secondChoices)].sort(
          (a, b) => directory.seat(a) - directory.seat(b),
        )

  const seerResult =
    action === 'seer_check' && prompt.submitted
      ? knowledge?.seer_results.find((result) => result.target === selection.targets[0])
      : undefined

  const detectiveResult =
    action === 'detective_check' && prompt.submitted && selection.targets.length === limit
      ? knowledge?.detective_results.findLast((result) =>
          selection.targets.every((target) => result.targets.includes(target)),
        )
      : undefined

  if (action === 'shaman_hex' && prompt.submitted) {
    return (
      <p className={styles.done} role="status">
        Đã yểm {directory.name(knowledge?.hexed)}. Đêm nay Tiên tri soi người này ra Xấu.
      </p>
    )
  }

  return (
    <div className={styles.prompt}>
      <p className={styles.title}>
        {biteCount > 1 ? `Chọn ${biteCount} người để cắn` : copy.title}
      </p>

      {action === 'wolf_choose' && biteCount > 1 && (
        <p className={styles.note}>
          Đêm nay bạn cắn {biteCount} người khác nhau, không được chọn chính mình. Vẫn đổi được tới
          khi hết giờ; hết giờ mà chưa chọn thì máy chọn thay.
        </p>
      )}

      {action === 'wolf_choose' && biteCount === 1 && (
        <p className={styles.note}>
          Cả bầy chọn giống nhau thì chốt ngay. Hết giờ mà còn lệch thì ai nhiều phiếu nhất bị cắn,
          hòa thì máy chọn ngẫu nhiên.
          {wolfRoles[youId] === 'alpha_wolf' && ' Lựa chọn của bạn tính 2 phiếu.'}
        </p>
      )}

      {action === 'shaman_hex' && (
        <p className={styles.note}>
          Đêm nay Tiên tri soi người này ra Xấu. Mỗi ngày yểm một người, gửi rồi không đổi được. Hết
          giờ thảo luận mà chưa yểm thì bỏ qua.
        </p>
      )}

      {action === 'priest_splash' && (
        <p className={styles.note}>
          Người này là Sói thì họ chết. <strong>Không phải Sói thì bạn chết.</strong> Cả ván chỉ vẩy
          một lần, gửi rồi không rút lại được. Chưa muốn dùng thì để dành cho ngày sau.
        </p>
      )}

      {action === 'guard_protect' && knowledge?.guard_last_target && (
        <p className={styles.note}>
          Đêm trước bạn đã bảo vệ {directory.name(knowledge.guard_last_target)}.
        </p>
      )}

      {action === 'hunter_aim' && (
        <p className={styles.note}>
          {aimed === null
            ? 'Bạn chưa nhắm ai. Hết giờ mà chưa chọn thì máy chọn ngẫu nhiên.'
            : `Bạn đang nhắm ${directory.name(aimed)}. Hết giờ mà không đổi thì giữ nguyên.`}
        </p>
      )}

      {action === 'beast_hunter_trap' && (
        <p className={styles.note}>
          Bẫy đặt đêm nay sẽ canh đêm sau. Không được đặt cùng một người hai đêm liền.
        </p>
      )}

      {action === 'piper_charm' && (
        <p className={styles.note}>
          Đêm nay chọn đúng {limit} người. Người đã bị mê hoặc thì không chọn lại được.
        </p>
      )}

      {witch !== null && (
        <div className={styles.witch}>
          <p className={styles.note}>
            {bitten === null
              ? 'Bạn không thấy ai bị Sói cắn đêm nay.'
              : `Đêm nay Sói cắn ${directory.name(bitten)}.`}
          </p>
          <Button
            variant="secondary"
            size="sm"
            aria-pressed={selection.save}
            disabled={locked || witch.save_used || bitten === null}
            onClick={() => setSelection((current) => ({ ...current, save: !current.save }))}
          >
            {witch.save_used ? 'Đã dùng bình cứu' : 'Dùng bình cứu'}
          </Button>
          <p className={styles.note}>
            {poisonLocked
              ? 'Bạn đã dùng bình độc.'
              : 'Bình độc: chọn một người bên dưới nếu muốn dùng.'}
          </p>
        </div>
      )}

      <ul className={styles.targets}>
        {prompt.targets.map((id) => {
          const wolves = wolvesOn(id)
          const pressed =
            selection.targets.length > 0
              ? selection.targets.includes(id)
              : wolfChoices !== null && (wolfChoices[youId] === id || secondChoices[youId] === id)
          return (
            <li key={id}>
              <Button
                variant="secondary"
                size="sm"
                className={styles.target}
                aria-pressed={pressed}
                disabled={locked || pending || poisonLocked || blocked.has(id)}
                onClick={() =>
                  setSelection((current) => ({
                    ...current,
                    targets: toggleTarget(current.targets, id, limit),
                  }))
                }
              >
                <Portrait seat={directory.seat(id)} playerId={id} size="md" />
                <span className={styles.name}>
                  <KnownName you={view.you} playerId={id} name={directory.name(id)} />
                  {id === youId && <span className={styles.you}> (bạn)</span>}
                </span>
                {charmed.includes(id) && <span className={styles.badge}>Đã bị mê hoặc</span>}
                {id === aimed && <span className={styles.badge}>Đang nhắm</span>}
                {id === trapped && <span className={styles.badge}>Đang có bẫy</span>}
                {id === hexed && <span className={styles.badge}>Đang bị yểm</span>}
                {wolves.length > 0 && (
                  <span className={styles.badge}>
                    Sói chọn: {biterNames(wolves, wolfRoles, directory)}
                  </span>
                )}
              </Button>
            </li>
          )
        })}
      </ul>

      {seerResult && (
        <p className={styles.result} role="status">
          {directory.name(seerResult.target)} là {ALIGNMENT_TEXT[seerResult.alignment]}.
        </p>
      )}

      {detectiveResult && (
        <p className={styles.result} role="status">
          {directory.name(detectiveResult.targets[0])} và{' '}
          {directory.name(detectiveResult.targets[1])}: {sameSideText(detectiveResult.same_side)}.
        </p>
      )}

      {prompt.submitted ? (
        <p className={styles.done} role="status">
          {copy.done}
        </p>
      ) : null}

      {!locked && (
        <Button
          busy={pending}
          disabled={command === null}
          onClick={() => {
            if (command !== null) {
              void send(command)
            }
          }}
        >
          {copy.confirm}
        </Button>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  )
}
