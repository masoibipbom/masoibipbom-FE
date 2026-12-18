import { describe, expect, it } from 'vitest'
import { shouldShowCover } from './cover'

describe('shouldShowCover', () => {
  it('hiện ở mọi lần tải trang ngoài phòng, kể cả vào bằng QR', () => {
    expect(shouldShowCover('/')).toBe(true)
    expect(shouldShowCover('/join/123456')).toBe(true)
    expect(shouldShowCover('/roles')).toBe(true)
  })

  it('không chặn người vào thẳng phòng', () => {
    expect(shouldShowCover('/room/123456')).toBe(false)
  })
})
