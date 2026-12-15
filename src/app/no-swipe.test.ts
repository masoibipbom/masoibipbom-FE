import { describe, expect, it } from 'vitest'
import { blockSwipeNavigation, isNearEdge, isPullDown } from './no-swipe'

type Touch = { readonly clientX: number; readonly clientY: number }

class TouchLike extends Event {
  readonly touches: readonly Touch[]

  constructor(type: string, touches: readonly Touch[]) {
    super(type, { cancelable: true })
    this.touches = touches
  }
}

const WIDTH = 390

function setup(scrollTop = 0) {
  const target = new EventTarget()
  const stop = blockSwipeNavigation(target, {
    viewportWidth: () => WIDTH,
    scrollTopAt: () => scrollTop,
  })
  const fire = (type: string, ...touches: Touch[]) => {
    const event = new TouchLike(type, touches)
    target.dispatchEvent(event)
    return event.defaultPrevented
  }
  return { fire, stop }
}

const at = (clientX: number, clientY: number): Touch => ({ clientX, clientY })

describe('isNearEdge', () => {
  it('nhận chạm trong 16px sát mép trái hoặc phải', () => {
    expect(isNearEdge(0, WIDTH, 16)).toBe(true)
    expect(isNearEdge(15, WIDTH, 16)).toBe(true)
    expect(isNearEdge(16, WIDTH, 16)).toBe(false)
    expect(isNearEdge(WIDTH - 10, WIDTH, 16)).toBe(true)
    expect(isNearEdge(WIDTH / 2, WIDTH, 16)).toBe(false)
  })
})

describe('isPullDown', () => {
  it('chỉ tính là kéo xuống khi đi xuống nhiều hơn đi ngang', () => {
    const start = { x: 100, y: 100 }
    expect(isPullDown(start, { x: 105, y: 140 })).toBe(true)
    expect(isPullDown(start, { x: 160, y: 120 })).toBe(false)
    expect(isPullDown(start, { x: 100, y: 60 })).toBe(false)
  })
})

describe('blockSwipeNavigation', () => {
  it('chặn chạm bắt đầu sát mép để Safari không vuốt quay lại hay tiến tới', () => {
    const { fire } = setup()
    expect(fire('touchstart', at(5, 300))).toBe(true)
    expect(fire('touchstart', at(WIDTH - 5, 300))).toBe(true)
    expect(fire('touchstart', at(WIDTH / 2, 300))).toBe(false)
  })

  it('chặn kéo xuống khi đang ở đầu trang để không tải lại', () => {
    const { fire } = setup(0)
    fire('touchstart', at(200, 100))
    expect(fire('touchmove', at(202, 180))).toBe(true)
  })

  it('để yên kéo xuống khi vùng cuộn chưa ở đầu, kéo lên và vuốt ngang', () => {
    const scrolled = setup(120)
    scrolled.fire('touchstart', at(200, 100))
    expect(scrolled.fire('touchmove', at(200, 180))).toBe(false)

    const top = setup(0)
    top.fire('touchstart', at(200, 300))
    expect(top.fire('touchmove', at(200, 200))).toBe(false)
    top.fire('touchstart', at(200, 300))
    expect(top.fire('touchmove', at(300, 310))).toBe(false)
  })

  it('bỏ qua cử chỉ hai ngón và lượt kéo sau khi đã nhấc tay', () => {
    const { fire } = setup(0)
    expect(fire('touchstart', at(5, 100), at(200, 100))).toBe(false)
    expect(fire('touchmove', at(5, 200), at(200, 200))).toBe(false)
    fire('touchstart', at(200, 100))
    fire('touchend')
    expect(fire('touchmove', at(200, 200))).toBe(false)
  })

  it('gỡ hết listener khi dọn', () => {
    const { fire, stop } = setup(0)
    stop()
    expect(fire('touchstart', at(5, 100))).toBe(false)
    expect(fire('touchmove', at(5, 200))).toBe(false)
  })
})
