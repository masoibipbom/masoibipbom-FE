import { describe, expect, it } from 'vitest'
import { LOADING_TIPS, SLIDE_MS, cycled } from './tips'

describe('mẹo màn tải', () => {
  it('có 8 mẹo đã duyệt, không câu nào rỗng hay trùng', () => {
    expect(LOADING_TIPS).toHaveLength(8)
    expect(new Set(LOADING_TIPS).size).toBe(LOADING_TIPS.length)
    expect(LOADING_TIPS.every((tip) => tip.trim().length > 0)).toBe(true)
  })

  it('đổi mỗi 4 giây', () => {
    expect(SLIDE_MS).toBe(4000)
  })

  it('cycled quay vòng và không lỗi khi danh sách rỗng', () => {
    const items = ['a', 'b', 'c']
    expect(cycled(items, 0)).toBe('a')
    expect(cycled(items, 4)).toBe('b')
    expect(cycled(items, -1)).toBe('c')
    expect(cycled([], 3)).toBeUndefined()
  })
})
