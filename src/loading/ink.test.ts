import { describe, expect, it } from 'vitest'
import {
  CORE_SHARE,
  INK_DRAW_MS,
  INK_STROKES,
  type Point,
  brushStrokes,
  coverRect,
  PRESSURE_FLOOR,
  STROKES_END,
  type BrushStroke,
  dryness,
  fillAlpha,
  pathLength,
  pointAt,
  pressureAt,
  strokeProgress,
  wetKeep,
} from './ink'

function distanceToSegment(from: Point, to: Point, target: Point): number {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const lengthSquared = dx * dx + dy * dy
  const t =
    lengthSquared === 0
      ? 0
      : Math.min(
          1,
          Math.max(0, ((target.x - from.x) * dx + (target.y - from.y) * dy) / lengthSquared),
        )
  return Math.hypot(target.x - (from.x + dx * t), target.y - (from.y + dy * t))
}

function coreCovers(stroke: BrushStroke, target: Point): boolean {
  const total = pathLength(stroke.points)
  let walked = 0
  for (let index = 1; index < stroke.points.length; index += 1) {
    const from = stroke.points[index - 1]
    const to = stroke.points[index]
    if (!from || !to) {
      continue
    }
    const piece = Math.hypot(to.x - from.x, to.y - from.y)
    const pressure = Math.min(pressureAt(walked / total), pressureAt((walked + piece) / total))
    walked += piece
    if (distanceToSegment(from, to, target) <= (stroke.width * CORE_SHARE * pressure) / 2) {
      return true
    }
  }
  return false
}

describe('nét cọ mực', () => {
  it('vẽ trong 2,5 giây với 4 nét', () => {
    expect(INK_DRAW_MS).toBe(2500)
    expect(INK_STROKES).toBe(4)
    expect(brushStrokes(1, 390, 844)).toHaveLength(INK_STROKES)
  })

  it.each([
    [390, 844],
    [430, 932],
    [844, 390],
  ])('phần lõi đặc của các nét, tính cả lực tay, phủ kín màn %ix%i', (width, height) => {
    for (let seed = 0; seed < 40; seed += 1) {
      const strokes = brushStrokes(seed, width, height)
      for (let x = 0; x <= width; x += width / 24) {
        for (let y = 0; y <= height; y += height / 48) {
          const covered = strokes.some((stroke) => coreCovers(stroke, { x, y }))
          expect(covered, `seed ${seed} hở ở ${x},${y}`).toBe(true)
        }
      }
    }
  })

  it('các nét lần lượt nối nhau, nét cuối xong trước khi lấp chỗ hở', () => {
    const strokes = brushStrokes(7, 390, 844)
    expect(strokes[0]?.start).toBe(0)
    expect(strokes.at(-1)?.end).toBeCloseTo(STROKES_END)
    for (let index = 1; index < strokes.length; index += 1) {
      const previous = strokes[index - 1]
      const current = strokes[index]
      expect(current && previous && current.start > previous.start).toBe(true)
      expect(current && previous && current.start < previous.end).toBe(true)
    }
  })

  it('cùng seed cho cùng nét, khác seed thì khác', () => {
    expect(brushStrokes(3, 390, 844)).toEqual(brushStrokes(3, 390, 844))
    expect(brushStrokes(3, 390, 844)).not.toEqual(brushStrokes(4, 390, 844))
  })

  it('strokeProgress đi từ 0 tới 1 theo thời gian của từng nét', () => {
    const [first] = brushStrokes(2, 390, 844)
    if (!first) {
      throw new Error('thiếu nét')
    }
    expect(strokeProgress(first, -1)).toBe(0)
    expect(strokeProgress(first, first.start)).toBe(0)
    expect(strokeProgress(first, (first.start + first.end) / 2)).toBeCloseTo(0.5)
    expect(strokeProgress(first, first.end)).toBe(1)
    expect(strokeProgress(first, 2)).toBe(1)
  })

  it('pointAt và pathLength đi đúng trên đường gấp khúc', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 3, y: 4 },
      { x: 3, y: 10 },
    ]
    expect(pathLength(points)).toBe(11)
    expect(pointAt(points, 2.5)).toEqual({ x: 1.5, y: 2 })
    expect(pointAt(points, 8)).toEqual({ x: 3, y: 7 })
    expect(pointAt(points, 99)).toEqual({ x: 3, y: 10 })
  })

  it('lực tay: đặt cọ nặng, giữa nét mảnh dần, cuối nét nhấc cọ thon lại', () => {
    expect(pressureAt(0)).toBeCloseTo(0.45)
    expect(pressureAt(0.08)).toBeCloseTo(1.05)
    expect(pressureAt(0.5)).toBeLessThan(pressureAt(0.1))
    expect(pressureAt(0.88)).toBeCloseTo(PRESSURE_FLOOR)
    expect(pressureAt(1)).toBeCloseTo(PRESSURE_FLOOR * 0.25)
    expect(pressureAt(-1)).toBe(pressureAt(0))
    expect(pressureAt(2)).toBe(pressureAt(1))
  })

  it('cọ khô dần về cuối nét', () => {
    expect(dryness(0)).toBe(0)
    expect(dryness(0.5)).toBe(0)
    expect(dryness(0.75)).toBeCloseTo(0.5)
    expect(dryness(1)).toBe(1)
  })

  it('lấp chỗ hở chỉ chạy sau khi các nét xong', () => {
    expect(fillAlpha(0)).toBe(0)
    expect(fillAlpha(STROKES_END)).toBe(0)
    expect(fillAlpha((STROKES_END + 1) / 2)).toBeCloseTo(0.5)
    expect(fillAlpha(1)).toBe(1)
  })

  it('mực ướt nhạt đi một nửa sau mỗi chu kỳ bán rã', () => {
    expect(wetKeep(0, 200)).toBe(1)
    expect(wetKeep(200, 200)).toBeCloseTo(0.5)
    expect(wetKeep(400, 200)).toBeCloseTo(0.25)
    expect(wetKeep(Number.NaN, 200)).toBe(1)
    expect(wetKeep(100, 0)).toBe(1)
  })

  it('coverRect phủ kín và canh mép trên như object-fit cover', () => {
    for (const [imageWidth, imageHeight, width, height] of [
      [830, 1896, 390, 844],
      [830, 1798, 430, 800],
      [830, 1896, 844, 390],
    ] as const) {
      const rect = coverRect(imageWidth, imageHeight, width, height)
      expect(rect.width).toBeGreaterThanOrEqual(width - 1e-9)
      expect(rect.height).toBeGreaterThanOrEqual(height - 1e-9)
      expect(rect.y).toBe(0)
      expect(rect.x).toBeCloseTo((width - rect.width) / 2)
      expect(rect.width / rect.height).toBeCloseTo(imageWidth / imageHeight)
    }
    expect(coverRect(0, 0, 390, 844)).toEqual({ x: 0, y: 0, width: 390, height: 844 })
  })
})
