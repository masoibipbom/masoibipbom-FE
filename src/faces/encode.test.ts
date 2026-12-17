import { describe, expect, it } from 'vitest'
import { JPEG_QUALITIES, smallestFittingJpeg } from './encode'

function blobOf(size: number, type = 'image/jpeg'): Blob {
  return new Blob([new Uint8Array(size)], { type })
}

describe('smallestFittingJpeg', () => {
  it('giảm chất lượng tới khi ảnh vừa giới hạn', async () => {
    const tried: number[] = []
    const result = await smallestFittingJpeg(async (quality) => {
      tried.push(quality)
      return blobOf(quality > 0.6 ? 5000 : 900)
    }, 1000)
    expect(result?.size).toBe(900)
    expect(tried).toEqual([0.86, 0.76, 0.66, 0.56])
  })

  it('trả null khi mọi mức đều quá lớn hoặc trình duyệt không ra JPEG', async () => {
    expect(await smallestFittingJpeg(async () => blobOf(5000), 1000)).toBeNull()
    expect(await smallestFittingJpeg(async () => blobOf(10, 'image/png'), 1000)).toBeNull()
    let calls = 0
    expect(
      await smallestFittingJpeg(async () => {
        calls += 1
        return null
      }, 1000),
    ).toBeNull()
    expect(calls).toBe(JPEG_QUALITIES.length)
  })
})
