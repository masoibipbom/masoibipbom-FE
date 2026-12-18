import { useState } from 'react'
import { Button } from '../../../components/Button'
import { ErrorText } from '../../../components/Field'
import { ALIGNMENT_TEXT, sameSideText } from '../../../game/labels'
import { type PlayerDirectory, playerDirectory } from '../../../game/players'
import {
  PROMPT_COPY,
  SPIN_COMMAND,
  type TargetAction,
  witchSpinCommand,
} from '../../../game/prompt'
import { resultKey } from '../../../game/spin'
import type { KnowledgeView } from '../../../protocol/generated/KnowledgeView'
import type { PromptView } from '../../../protocol/generated/PromptView'
import type { StateView } from '../../../protocol/generated/StateView'
import { useCommand } from '../room-commands'
import { SpinWheel } from './SpinWheel'
import styles from './TargetPrompt.module.css'

type SpinPromptProps = {
  readonly view: StateView
  readonly prompt: PromptView
  readonly action: TargetAction
}

function outcomeText(
  action: TargetAction,
  result: readonly string[],
  knowledge: KnowledgeView | null,
  directory: PlayerDirectory,
): string {
  const [first] = result
  switch (action) {
    case 'seer_check': {
      const check = knowledge?.seer_results.findLast((item) => item.target === first)
      return check
        ? `${directory.name(first)} là ${ALIGNMENT_TEXT[check.alignment]}.`
        : `Vòng quay chọn ${directory.name(first)}.`
    }
    case 'detective_check': {
      const check = knowledge?.detective_results.findLast((item) =>
        result.every((target) => item.targets.includes(target)),
      )
      return check
        ? `${directory.names(result)}: ${sameSideText(check.same_side)}.`
        : `Vòng quay chọn ${directory.names(result)}.`
    }
    case 'witch_act':
      return `Bình độc trúng ${directory.name(first)}.`
    default:
      return `Vòng quay chọn ${directory.names(result)}.`
  }
}

export function SpinPrompt({ view, prompt, action }: SpinPromptProps) {
  const spin = useCommand()
  const confirm = useCommand()
  const [save, setSave] = useState(false)
  const result = prompt.spin_result
  const [settled, setSettled] = useState(resultKey(result))
  const directory = playerDirectory(view.players)
  const knowledge = view.you.knowledge
  const copy = PROMPT_COPY[action]
  const witch = action === 'witch_act' ? (knowledge?.witch ?? null) : null
  const bitten = prompt.bitten_id ?? null
  const poisonUsed = witch?.poison_used ?? false
  const canSpin = result === null && !prompt.submitted && !poisonUsed
  const showOutcome = result !== null && settled === resultKey(result)

  return (
    <div className={styles.prompt}>
      <p className={styles.title}>{copy.title}</p>
      <p className={styles.note}>
        {witch === null
          ? 'Đêm nay không chọn tay: bấm Quay, vòng quay chọn thay bạn. Chỉ quay một lần, kết quả là bắt buộc. Hết giờ mà chưa quay thì máy quay thay.'
          : 'Bình cứu vẫn bấm tay. Muốn dùng bình độc thì bấm Quay trước khi xác nhận: quay ra ai thì độc người đó. Hết giờ thì không cứu, không độc.'}
        {action === 'wolf_choose' &&
          ' Cả bầy quay chung một lần: Sói nào quay trước thì kết quả là con mồi của cả bầy.'}
      </p>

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
            aria-pressed={save}
            disabled={prompt.submitted || witch.save_used || bitten === null}
            onClick={() => setSave((value) => !value)}
          >
            {witch.save_used ? 'Đã dùng bình cứu' : 'Dùng bình cứu'}
          </Button>
          {poisonUsed && result === null && <p className={styles.note}>Bạn đã dùng bình độc.</p>}
        </div>
      )}

      <SpinWheel
        ids={prompt.targets}
        name={(id) => directory.name(id)}
        result={result}
        onSettled={setSettled}
      />

      {showOutcome && (
        <p className={styles.result} role="status">
          {outcomeText(action, result, knowledge, directory)}
        </p>
      )}

      {canSpin && (
        <Button
          variant={witch === null ? 'primary' : 'secondary'}
          busy={spin.pending}
          onClick={() => void spin.send(SPIN_COMMAND)}
        >
          {witch === null ? 'Quay' : 'Quay bình độc'}
        </Button>
      )}
      <ErrorText>{spin.error}</ErrorText>

      {witch !== null && !prompt.submitted && (
        <Button busy={confirm.pending} onClick={() => void confirm.send(witchSpinCommand(save))}>
          {copy.confirm}
        </Button>
      )}
      <ErrorText>{confirm.error}</ErrorText>

      {prompt.submitted && (
        <p className={styles.done} role="status">
          {action === 'wolf_choose' ? 'Bầy Sói đã quay. Chờ hết lượt…' : copy.done}
        </p>
      )}
    </div>
  )
}
