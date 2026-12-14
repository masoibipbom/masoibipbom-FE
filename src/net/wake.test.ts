import { describe, expect, it } from 'vitest'
import { type VisibilitySource, watchWake } from './wake'

class FakePage extends EventTarget implements VisibilitySource {
  visibilityState: DocumentVisibilityState = 'visible'
}

describe('watchWake', () => {
  it('gọi lại khi trang hiện lại, có mạng hoặc khôi phục từ bộ nhớ đệm; bỏ qua khi bị ẩn', () => {
    const page = new FakePage()
    const network = new EventTarget()
    let wakes = 0
    const stop = watchWake(() => (wakes += 1), page, network)

    page.visibilityState = 'hidden'
    page.dispatchEvent(new Event('visibilitychange'))
    expect(wakes).toBe(0)

    page.visibilityState = 'visible'
    page.dispatchEvent(new Event('visibilitychange'))
    network.dispatchEvent(new Event('online'))
    network.dispatchEvent(new Event('pageshow'))
    expect(wakes).toBe(3)

    stop()
    page.dispatchEvent(new Event('visibilitychange'))
    network.dispatchEvent(new Event('online'))
    expect(wakes).toBe(3)
  })
})
