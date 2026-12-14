import { describe, expect, it } from 'vitest'
import { blockZoom } from './no-zoom'

class TouchLike extends Event {
  readonly touches: { readonly length: number }

  constructor(type: string, count: number) {
    super(type, { cancelable: true })
    this.touches = { length: count }
  }
}

class WheelLike extends Event {
  readonly ctrlKey: boolean

  constructor(ctrlKey: boolean) {
    super('wheel', { cancelable: true })
    this.ctrlKey = ctrlKey
  }
}

function dispatch(target: EventTarget, event: Event): boolean {
  target.dispatchEvent(event)
  return event.defaultPrevented
}

describe('blockZoom', () => {
  it('chặn cử chỉ zoom của Safari, chụm hai ngón và Ctrl + cuộn', () => {
    const target = new EventTarget()
    blockZoom(target)
    expect(dispatch(target, new Event('gesturestart', { cancelable: true }))).toBe(true)
    expect(dispatch(target, new Event('gesturechange', { cancelable: true }))).toBe(true)
    expect(dispatch(target, new TouchLike('touchmove', 2))).toBe(true)
    expect(dispatch(target, new WheelLike(true))).toBe(true)
  })

  it('để yên vuốt một ngón và cuộn thường', () => {
    const target = new EventTarget()
    blockZoom(target)
    expect(dispatch(target, new TouchLike('touchmove', 1))).toBe(false)
    expect(dispatch(target, new WheelLike(false))).toBe(false)
  })

  it('gỡ hết listener khi dọn', () => {
    const target = new EventTarget()
    const stop = blockZoom(target)
    stop()
    expect(dispatch(target, new Event('gesturestart', { cancelable: true }))).toBe(false)
    expect(dispatch(target, new TouchLike('touchmove', 2))).toBe(false)
  })
})
