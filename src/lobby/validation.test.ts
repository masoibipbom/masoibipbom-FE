import { describe, expect, it } from 'vitest'
import { checkNickname, joinLink, normalizeRoomCode } from './validation'

describe('checkNickname', () => {
  it('trims and accepts 1 to 10 characters', () => {
    expect(checkNickname('  An  ')).toEqual({ ok: true, nickname: 'An' })
    expect(checkNickname('Nguyễn Văn')).toEqual({ ok: true, nickname: 'Nguyễn Văn' })
  })

  it('rejects empty or whitespace only', () => {
    expect(checkNickname('   ')).toEqual({ ok: false, reason: 'empty' })
  })

  it('counts Unicode code points, not UTF-16 units', () => {
    expect(checkNickname('😀😀😀😀😀😀😀😀😀😀').ok).toBe(true)
    expect(checkNickname('12345678901')).toEqual({ ok: false, reason: 'too_long' })
  })
})

describe('normalizeRoomCode', () => {
  it('keeps leading zeros and strips spaces', () => {
    expect(normalizeRoomCode('012 345')).toBe('012345')
  })

  it('rejects wrong length or non digits', () => {
    expect(normalizeRoomCode('12345')).toBeNull()
    expect(normalizeRoomCode('1234567')).toBeNull()
    expect(normalizeRoomCode('12a456')).toBeNull()
    expect(normalizeRoomCode('١٢٣٤٥٦')).toBeNull()
  })
})

describe('joinLink', () => {
  it('builds the link the QR code carries', () => {
    expect(joinLink('https://example.test', '004211')).toBe('https://example.test/join/004211')
  })
})
