import { describe, expect, it } from 'vitest'
import { isSidewaysPhone, PHONE_MAX_SHORT_SIDE, tryLockPortrait } from './orientation'

describe('isSidewaysPhone', () => {
  const phone = { landscape: true, coarsePointer: true, shortSide: 390 }

  it('chỉ chặn điện thoại đang cầm ngang', () => {
    expect(isSidewaysPhone(phone)).toBe(true)
    expect(isSidewaysPhone({ ...phone, landscape: false })).toBe(false)
  })

  it('không chặn máy tính và máy tính bảng', () => {
    expect(isSidewaysPhone({ ...phone, coarsePointer: false })).toBe(false)
    expect(isSidewaysPhone({ ...phone, shortSide: PHONE_MAX_SHORT_SIDE })).toBe(false)
  })
})

describe('tryLockPortrait', () => {
  it('trình duyệt không có lock thì bỏ qua', async () => {
    expect(await tryLockPortrait(null)).toBe(false)
    expect(await tryLockPortrait({ type: 'portrait-primary' })).toBe(false)
  })

  it('báo đúng khi khóa được và khi bị từ chối', async () => {
    const asked: string[] = []
    const granted = {
      lock: (type: string) => {
        asked.push(type)
        return Promise.resolve()
      },
    }
    expect(await tryLockPortrait(granted)).toBe(true)
    expect(asked).toEqual(['portrait'])
    const refused = { lock: () => Promise.reject(new Error('cần toàn màn hình')) }
    expect(await tryLockPortrait(refused)).toBe(false)
  })
})
