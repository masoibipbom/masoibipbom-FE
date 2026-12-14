export const NICKNAME_MAX_CHARS = 10

export type NicknameCheck =
  | { readonly ok: true; readonly nickname: string }
  | { readonly ok: false; readonly reason: 'empty' | 'too_long' }

export function checkNickname(raw: string): NicknameCheck {
  const nickname = raw.trim()
  const length = [...nickname].length
  if (length === 0) {
    return { ok: false, reason: 'empty' }
  }
  if (length > NICKNAME_MAX_CHARS) {
    return { ok: false, reason: 'too_long' }
  }
  return { ok: true, nickname }
}

export function nicknameProblemText(reason: 'empty' | 'too_long'): string {
  return reason === 'empty'
    ? 'Nhập tên của bạn.'
    : `Tên dài tối đa ${NICKNAME_MAX_CHARS} ký tự.`
}

export function normalizeRoomCode(raw: string): string | null {
  const code = raw.replace(/\s+/g, '')
  return /^[0-9]{6}$/.test(code) ? code : null
}

export function joinLink(origin: string, code: string): string {
  return `${origin}/join/${code}`
}
