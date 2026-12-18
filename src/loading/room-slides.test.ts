import { describe, expect, it } from 'vitest'
import { ROOM_LOADING_IMAGES } from './assets'
import { ROOM_SLIDES, roomDeck, roomSlideImage } from './room-slides'
import { LOADING_TIPS } from './tips'

describe('ROOM_SLIDES', () => {
  it('có 11 cặp, id và mẹo không trùng, không rỗng', () => {
    expect(ROOM_SLIDES).toHaveLength(11)
    expect(new Set(ROOM_SLIDES.map((slide) => slide.id)).size).toBe(11)
    expect(new Set(ROOM_SLIDES.map((slide) => slide.tip)).size).toBe(11)
    expect(ROOM_SLIDES.every((slide) => slide.tip.trim().length > 0)).toBe(true)
  })

  it('cặp đầu là Thợ săn người', () => {
    expect(ROOM_SLIDES[0]?.id).toBe('headhunter')
    expect(ROOM_SLIDES[0]?.tip).toContain('Thợ săn người')
  })
})

describe('roomDeck', () => {
  it('chưa cặp nào có ảnh thì dùng 4 ảnh cũ và 8 mẹo cũ, không ghép', () => {
    expect(roomDeck(ROOM_SLIDES.map((slide) => ({ ...slide, ready: false })))).toEqual({
      images: ROOM_LOADING_IMAGES,
      tips: LOADING_TIPS,
      paired: false,
    })
  })

  it('chỉ lấy các cặp đã có ảnh, giữ thứ tự, ảnh và mẹo cùng vị trí', () => {
    const slides = [
      { id: 'a', tip: 'mẹo a', ready: true },
      { id: 'b', tip: 'mẹo b', ready: false },
      { id: 'c', tip: 'mẹo c', ready: true },
    ]
    expect(roomDeck(slides)).toEqual({
      images: ['/ui/loading-room-1.webp', '/ui/loading-room-3.webp'],
      tips: ['mẹo a', 'mẹo c'],
      paired: true,
    })
  })

  it('ảnh theo số thứ tự loading-room-N, đủ 11 cặp đã bật', () => {
    expect(roomSlideImage('headhunter')).toBe('/ui/loading-room-1.webp')
    expect(roomSlideImage('alpha-wolf')).toBe('/ui/loading-room-11.webp')
    expect(ROOM_SLIDES.every((slide) => slide.ready)).toBe(true)
  })
})
