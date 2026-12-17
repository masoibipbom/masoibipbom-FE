import { describe, expect, it } from 'vitest'
import { uprightPixels } from './portraits'

describe('uprightPixels', () => {
  it('lật ảnh đọc từ WebGL cho đúng chiều', () => {
    const source = new Uint8Array([1, 1, 1, 255, 2, 2, 2, 255, 3, 3, 3, 255, 4, 4, 4, 255])

    const reds = [...uprightPixels(source, 2)].filter((_, index) => index % 4 === 0)

    expect(reds).toEqual([3, 4, 1, 2])
  })

  it('trả lại màu gốc cho viền nửa trong suốt, để trống chỗ trong suốt hẳn', () => {
    expect([...uprightPixels(new Uint8Array([100, 50, 25, 127]), 1)]).toEqual([201, 100, 50, 127])
    expect([...uprightPixels(new Uint8Array([9, 9, 9, 0]), 1)]).toEqual([0, 0, 0, 0])
  })
})
