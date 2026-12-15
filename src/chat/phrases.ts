import type { ChatPhrase } from '../protocol/generated/ChatPhrase'

export const CHAT_TEXT: Readonly<Record<ChatPhrase, string>> = {
  not_wolf: 'T không phải Sói!',
  trust_me: 'Duma tin t đi!',
  i_am_human: 'T là người mà',
  crying: 'Huhu',
  suspicious: 'Ê nghi lắm nha...',
  liar: 'Xạo quá ba ơi!',
  why_silent: 'Sao im re vậy?',
  show_proof: 'Bằng chứng đâu?',
  agree: 'Chuẩn luôn!',
  hold_vote: 'Khoan, đừng vote t!',
  hurry_up: 'Lẹ lẹ coi!',
  laughing: 'Há há há',
}

export function isChatPhrase(value: unknown): value is ChatPhrase {
  return typeof value === 'string' && Object.hasOwn(CHAT_TEXT, value)
}

export const CHAT_PHRASES: readonly ChatPhrase[] = Object.keys(CHAT_TEXT).filter(isChatPhrase)
