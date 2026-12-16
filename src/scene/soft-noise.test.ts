import { describe, expect, it } from 'vitest'
import { noiseAt, softNoise } from './soft-noise'

describe('softNoise', () => {
  it('cố định theo seed và dùng hết dải sáng tối', () => {
    const noise = softNoise(7, 32)
    expect(softNoise(7, 32)).toEqual(noise)
    expect(Math.min(...noise)).toBe(0)
    expect(Math.max(...noise)).toBe(255)
  })
})

describe('noiseAt', () => {
  it('lặp lại liền mạch sau mỗi ô, kể cả tọa độ âm', () => {
    for (const [u, v] of [
      [0.13, 0.71],
      [0.999, 0.002],
      [-0.4, 0.5],
    ] as const) {
      expect(noiseAt(u + 1, v - 1)).toBeCloseTo(noiseAt(u, v), 5)
    }
  })

  it('đổi mềm, không có vết cắt ở mép ô', () => {
    for (let step = 0; step < 200; step += 1) {
      const u = -0.5 + step / 100
      expect(Math.abs(noiseAt(u + 0.002, 0.3) - noiseAt(u, 0.3))).toBeLessThan(0.05)
    }
  })
})
