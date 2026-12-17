import { describe, expect, it } from 'vitest'
import { type LabelBox, MAX_SHIFT, labelScale, spreadLabels } from './label-spread'

function overlapping(boxes: readonly LabelBox[]): number {
  const shifts = spreadLabels(boxes)
  const placed = boxes.map((box, index) => ({
    ...box,
    x: box.x + (shifts[index]?.x ?? 0),
    y: box.y + (shifts[index]?.y ?? 0),
  }))
  return placed.flatMap((a, index) =>
    placed
      .slice(index + 1)
      .filter(
        (b) =>
          Math.abs(a.x - b.x) < (a.width + b.width) / 2 - 1 &&
          Math.abs(a.y - b.y) < (a.height + b.height) / 2 - 1,
      ),
  ).length
}

describe('spreadLabels', () => {
  it('để yên tên đã tách rời', () => {
    const shifts = spreadLabels([
      { x: 0, y: 0, width: 40, height: 20 },
      { x: 100, y: 0, width: 40, height: 20 },
    ])
    expect(shifts).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ])
  })

  it('tách hai tên đè lên nhau, mỗi bên nhường một nửa', () => {
    const [first, second] = spreadLabels([
      { x: 0, y: 0, width: 40, height: 20 },
      { x: 2, y: 12, width: 40, height: 20 },
    ])
    expect(first?.y).toBeCloseTo(-5)
    expect(second?.y).toBeCloseTo(5)
  })

  it('15 tên quanh vòng tròn nhỏ không còn đè nhau', () => {
    const ring = Array.from({ length: 15 }, (_, index) => ({
      x: 195 + Math.cos((index / 15) * Math.PI * 2) * 75,
      y: 400 + Math.sin((index / 15) * Math.PI * 2) * 42,
      width: 40,
      height: 18,
    }))
    expect(overlapping(ring)).toBe(0)
  })

  it('không đẩy tên đi quá xa chủ của nó', () => {
    const pile = Array.from({ length: 15 }, (_, index) => ({
      x: index,
      y: index,
      width: 80,
      height: 20,
    }))
    for (const { x, y } of spreadLabels(pile)) {
      expect(Math.abs(x)).toBeLessThanOrEqual(MAX_SHIFT)
      expect(Math.abs(y)).toBeLessThanOrEqual(MAX_SHIFT)
    }
  })
})

describe('labelScale', () => {
  it('giữ nguyên ở góc thường, nhỏ dần khi thu nhỏ nhưng vẫn đọc được', () => {
    expect(labelScale(0.7)).toBe(1)
    expect(labelScale(1)).toBe(1)
    expect(labelScale(1.5)).toBeLessThan(1)
    expect(labelScale(2.2)).toBeGreaterThanOrEqual(0.82)
  })
})
