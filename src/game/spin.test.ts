import { describe, expect, it } from 'vitest'
import {
  landingRotation,
  pointOnWheel,
  restingRotation,
  resultKey,
  wheelLabel,
  wheelSegments,
} from './spin'

describe('wheelSegments', () => {
  it('chia đều vòng tròn theo thứ tự ô', () => {
    const segments = wheelSegments(['a', 'b', 'c', 'd'])
    expect(segments.map((segment) => [segment.start, segment.end, segment.center])).toEqual([
      [0, 90, 45],
      [90, 180, 135],
      [180, 270, 225],
      [270, 360, 315],
    ])
  })
})

describe('landingRotation', () => {
  it('dừng đúng tâm ô dưới kim ở đỉnh, sau ít nhất số vòng đã định', () => {
    for (const current of [0, 37, 720, 1000]) {
      for (const center of [12, 45, 180, 359]) {
        const rotation = landingRotation(current, center, 4)
        expect(rotation - current).toBeGreaterThanOrEqual(4 * 360)
        expect(rotation - current).toBeLessThan(5 * 360)
        expect((((rotation + center) % 360) + 360) % 360).toBeCloseTo(0)
      }
    }
  })

  it('góc nghỉ đưa tâm ô về đỉnh', () => {
    expect(restingRotation(90)).toBe(270)
    expect(restingRotation(0)).toBe(0)
  })
})

describe('pointOnWheel', () => {
  it('đo góc theo chiều kim đồng hồ từ đỉnh', () => {
    const top = pointOnWheel(0, 10)
    const right = pointOnWheel(90, 10)
    expect(top.x).toBeCloseTo(0)
    expect(top.y).toBeCloseTo(-10)
    expect(right.x).toBeCloseTo(10)
    expect(right.y).toBeCloseTo(0)
  })
})

describe('wheelLabel', () => {
  it('giữ nguyên tên giả dài nhất, cắt tên dài hơn', () => {
    expect(wheelLabel('nhỏ kia kìa')).toBe('nhỏ kia kìa')
    expect(wheelLabel('một cái tên rất dài')).toBe('một cái tê…')
  })
})

describe('resultKey', () => {
  it('phân biệt chưa quay với từng kết quả', () => {
    expect(resultKey(null)).toBeNull()
    expect(resultKey(['a', 'b'])).toBe('a|b')
  })
})
