import { describe, expect, it } from 'vitest'
import { CHAT_PHRASES, CHAT_TEXT, isChatPhrase } from './phrases'

describe('câu chat mẫu', () => {
  it('có 12 câu, không trùng chữ', () => {
    expect(CHAT_PHRASES).toHaveLength(12)
    expect(new Set(Object.values(CHAT_TEXT)).size).toBe(12)
  })

  it('chỉ nhận mã câu có trong danh sách', () => {
    expect(isChatPhrase('trust_me')).toBe(true)
    expect(isChatPhrase('tự gõ')).toBe(false)
    expect(isChatPhrase('toString')).toBe(false)
    expect(isChatPhrase(null)).toBe(false)
  })
})
