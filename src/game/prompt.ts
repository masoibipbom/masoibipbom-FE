import type { ClientMessage } from '../protocol/generated/ClientMessage'
import type { KnowledgeView } from '../protocol/generated/KnowledgeView'
import type { PromptActionView } from '../protocol/generated/PromptActionView'
import type { PromptView } from '../protocol/generated/PromptView'

export type TargetAction = Exclude<PromptActionView, 'ready' | 'vote'>

export type PromptCopy = {
  readonly title: string
  readonly confirm: string
  readonly done: string
}

export const PROMPT_COPY: Record<TargetAction, PromptCopy> = {
  cupid_pair: {
    title: 'Chọn hai người để ghép thành cặp đôi',
    confirm: 'Ghép đôi',
    done: 'Đã ghép đôi. Chờ hết lượt…',
  },
  guard_protect: {
    title: 'Chọn người để bảo vệ đêm nay',
    confirm: 'Bảo vệ',
    done: 'Đã chọn người bảo vệ. Chờ hết lượt…',
  },
  beast_hunter_trap: {
    title: 'Chọn người để đặt bẫy',
    confirm: 'Đặt bẫy',
    done: 'Đã đặt bẫy. Chờ hết lượt…',
  },
  hunter_aim: {
    title: 'Chọn người sẽ chết theo bạn',
    confirm: 'Nhắm',
    done: 'Đã chọn mục tiêu. Chờ hết lượt…',
  },
  wolf_choose: {
    title: 'Chọn người để cắn',
    confirm: 'Chọn',
    done: 'Bạn đã chọn. Vẫn đổi được tới khi hết giờ',
  },
  witch_act: {
    title: 'Dùng bình thuốc',
    confirm: 'Xác nhận',
    done: 'Đã dùng lượt. Chờ hết lượt…',
  },
  seer_check: {
    title: 'Chọn người để soi',
    confirm: 'Soi',
    done: 'Đã soi. Chờ hết lượt…',
  },
  detective_check: {
    title: 'Chọn hai người để điều tra',
    confirm: 'Điều tra',
    done: 'Đã điều tra. Chờ hết lượt…',
  },
  piper_charm: {
    title: 'Chọn người để mê hoặc',
    confirm: 'Mê hoặc',
    done: 'Đã mê hoặc. Chờ hết lượt…',
  },
  decoy: {
    title: 'Chọn người bạn nghi ngờ',
    confirm: 'Xác nhận',
    done: 'Đã chọn. Chờ hết lượt…',
  },
  shaman_hex: {
    title: 'Chọn người để yểm',
    confirm: 'Yểm',
    done: 'Đã yểm',
  },
  priest_splash: {
    title: 'Chọn người để vẩy nước thánh',
    confirm: 'Vẩy',
    done: 'Đã vẩy nước thánh',
  },
}

export type Selection = {
  readonly targets: readonly string[]
  readonly save: boolean
}

export const EMPTY_SELECTION: Selection = { targets: [], save: false }

export function isTargetAction(action: PromptActionView): action is TargetAction {
  return action !== 'ready' && action !== 'vote'
}

export function selectionLimit(action: TargetAction, charmCount = 1, biteCount = 1): number {
  switch (action) {
    case 'cupid_pair':
    case 'detective_check':
      return 2
    case 'piper_charm':
      return charmCount
    case 'wolf_choose':
      return biteCount
    default:
      return 1
  }
}

export function blockedTargets(
  action: TargetAction,
  youId: string,
  knowledge: KnowledgeView | null,
  biteCount = 1,
): ReadonlySet<string> {
  switch (action) {
    case 'piper_charm':
      return new Set([youId, ...(knowledge?.charmed ?? [])])
    case 'hunter_aim':
    case 'detective_check':
      return new Set([youId])
    case 'beast_hunter_trap':
      return new Set(knowledge?.trap_target ? [knowledge.trap_target] : [])
    case 'wolf_choose':
      return new Set(biteCount > 1 ? [youId] : [])
    default:
      return new Set()
  }
}

export function wolvesOn(
  target: string,
  ...choices: readonly Readonly<Record<string, string>>[]
): readonly string[] {
  const wolves = choices.flatMap((picks) =>
    Object.entries(picks)
      .filter(([, chosen]) => chosen === target)
      .map(([wolf]) => wolf),
  )
  return [...new Set(wolves)]
}

export function toggleTarget(
  selected: readonly string[],
  id: string,
  limit: number,
): readonly string[] {
  if (selected.includes(id)) {
    return selected.filter((item) => item !== id)
  }
  const next = [...selected, id]
  return next.slice(Math.max(0, next.length - limit))
}

export function promptCommand(
  action: TargetAction,
  selection: Selection,
  limit = selectionLimit(action),
): ClientMessage | null {
  const [first, second] = selection.targets
  switch (action) {
    case 'cupid_pair':
      return first !== undefined && second !== undefined
        ? { type: 'cupid_pair', data: { a: first, b: second } }
        : null
    case 'detective_check':
      return first !== undefined && second !== undefined
        ? { type: 'detective_check', data: { targets: [first, second] } }
        : null
    case 'piper_charm':
      return selection.targets.length === limit
        ? { type: 'piper_charm', data: { targets: [...selection.targets] } }
        : null
    case 'witch_act':
      return { type: 'witch_act', data: { save: selection.save, poison: first ?? null } }
    case 'wolf_choose':
      if (limit > 1) {
        return first !== undefined && second !== undefined
          ? { type: 'wolf_choose', data: { targets: [first, second] } }
          : null
      }
      return first === undefined ? null : { type: 'wolf_choose', data: { target: first } }
    case 'guard_protect':
    case 'beast_hunter_trap':
    case 'hunter_aim':
    case 'seer_check':
    case 'decoy':
    case 'shaman_hex':
    case 'priest_splash':
      return first === undefined ? null : { type: action, data: { target: first } }
  }
}

const DAYTIME_ACTIONS: ReadonlySet<PromptActionView> = new Set(['shaman_hex', 'priest_splash'])

export function isDaytimeAction(action: PromptActionView): boolean {
  return DAYTIME_ACTIONS.has(action)
}

export function awaitsAction(prompt: PromptView | null): boolean {
  return prompt !== null && !prompt.submitted && !isDaytimeAction(prompt.action)
}

export function withoutGoneTargets(selection: Selection, targets: readonly string[]): Selection {
  return { ...selection, targets: selection.targets.filter((id) => targets.includes(id)) }
}

export function isSpinPrompt(prompt: PromptView): boolean {
  return prompt.spin_mode && isTargetAction(prompt.action) && !isDaytimeAction(prompt.action)
}

export const SPIN_COMMAND: ClientMessage = { type: 'spin' }

export function witchSpinCommand(save: boolean): ClientMessage {
  return { type: 'witch_act', data: { save, poison: null } }
}
