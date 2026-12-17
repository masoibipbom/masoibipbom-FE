import { describe, expect, it } from 'vitest'
import { SWIPE_PX, swipeIntent } from './swipe-toggle'

describe('swipeIntent', () => {
  it('kéo ngắn hơn ngưỡng là chạm', () => {
    expect(swipeIntent(SWIPE_PX - 1, 'up', false)).toBe('tap')
    expect(swipeIntent(-(SWIPE_PX - 1), 'down', true)).toBe('tap')
  })

  it('bảng dưới: vuốt lên mở, vuốt xuống thu', () => {
    expect(swipeIntent(-40, 'up', false)).toBe('open')
    expect(swipeIntent(40, 'up', true)).toBe('close')
  })

  it('bảng trên: vuốt xuống mở, vuốt lên thu', () => {
    expect(swipeIntent(40, 'down', false)).toBe('open')
    expect(swipeIntent(-40, 'down', true)).toBe('close')
  })

  it('vuốt về phía trạng thái đang có thì không đổi gì', () => {
    expect(swipeIntent(-40, 'up', true)).toBe('swiped')
    expect(swipeIntent(40, 'up', false)).toBe('swiped')
  })
})
