import { describe, expect, it } from 'vitest'
import {
  LOADING_TIPS,
  SLIDE_FADE_MS,
  SLIDE_MS,
  SLIDE_ZOOM,
  cycled,
  inOrder,
  shuffledOrder,
  slideState,
} from './tips'

describe('mẹo màn tải', () => {
  it('có 8 mẹo đã duyệt, không câu nào rỗng hay trùng', () => {
    expect(LOADING_TIPS).toHaveLength(8)
    expect(new Set(LOADING_TIPS).size).toBe(LOADING_TIPS.length)
    expect(LOADING_TIPS.every((tip) => tip.trim().length > 0)).toBe(true)
  })

  it('đổi mỗi 2,5 giây, mờ chéo 0,8 giây, phóng tới 108%', () => {
    expect(SLIDE_MS).toBe(2500)
    expect(SLIDE_FADE_MS).toBe(800)
    expect(SLIDE_ZOOM).toBe(1.08)
  })

  it('slideState đánh dấu ảnh đang hiện và ảnh đang mờ đi', () => {
    expect(slideState('a', 'a', undefined)).toBe('current')
    expect(slideState('b', 'a', 'b')).toBe('previous')
    expect(slideState('c', 'a', 'b')).toBe('idle')
    expect(slideState('a', undefined, undefined)).toBe('idle')
    expect(slideState('a', 'a', 'a')).toBe('current')
  })

  it('cycled quay vòng và không lỗi khi danh sách rỗng', () => {
    const items = ['a', 'b', 'c']
    expect(cycled(items, 0)).toBe('a')
    expect(cycled(items, 4)).toBe('b')
    expect(cycled(items, -1)).toBe('c')
    expect(cycled([], 3)).toBeUndefined()
  })
})

describe('thứ tự trang ngẫu nhiên', () => {
  it('shuffledOrder là một hoán vị đủ mọi trang', () => {
    for (let seed = 0; seed < 20; seed += 1) {
      const order = shuffledOrder(11)
      expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: 11 }, (_, i) => i))
    }
    expect(shuffledOrder(0)).toEqual([])
  })

  it('shuffledOrder dùng nguồn ngẫu nhiên được truyền vào', () => {
    expect(shuffledOrder(3, () => 0)).toEqual([1, 2, 0])
    expect(shuffledOrder(3, () => 0.999)).toEqual([0, 1, 2])
  })

  it('inOrder đi theo thứ tự đã xáo rồi quay vòng', () => {
    const items = ['a', 'b', 'c']
    const order = [2, 0, 1]
    expect([0, 1, 2, 3].map((step) => inOrder(items, order, step))).toEqual(['c', 'a', 'b', 'c'])
    expect(inOrder(items, [], 0)).toBeUndefined()
  })
})
