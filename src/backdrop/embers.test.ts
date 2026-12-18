import { describe, expect, it } from 'vitest'
import {
  advanceEmber,
  emberCount,
  emberFlipWidth,
  emberOpacity,
  EMBER_MAX_STEP,
  fitEmbers,
  isEmberGone,
  spawnEmber,
  type Random,
} from './embers'

function sequence(values: readonly number[]): Random {
  let index = 0
  return () => {
    const value = values[index % values.length] ?? 0
    index += 1
    return value
  }
}

describe('emberCount', () => {
  it('theo diện tích màn nhưng có trần và sàn', () => {
    expect(emberCount(390, 844)).toBe(118)
    expect(emberCount(100, 100)).toBe(24)
    expect(emberCount(2000, 2000)).toBe(130)
    expect(emberCount(0, 0)).toBe(24)
  })
})

describe('spawnEmber', () => {
  it('hạt đỏ nằm bên trái, hạt trắng nằm bên phải', () => {
    const random = Math.random
    for (let i = 0; i < 500; i += 1) {
      const ember = spawnEmber(random, 400, 800, true)
      if (ember.kind === 'blood') {
        expect(ember.x).toBeLessThanOrEqual(400 * 0.62)
      } else {
        expect(ember.x).toBeGreaterThanOrEqual(400 * 0.38)
      }
      expect(ember.y).toBeGreaterThanOrEqual(0)
      expect(ember.y).toBeLessThanOrEqual(800)
    }
  })

  it('hạt mới sinh khi đang chạy nằm dưới mép màn', () => {
    const ember = spawnEmber(sequence([0.9, 0.5]), 400, 800, false)
    expect(ember.kind).toBe('moon')
    expect(ember.y).toBeGreaterThan(800)
  })
})

describe('advanceEmber', () => {
  it('bay lên và không nhảy xa khi khung hình bị trễ', () => {
    const ember = spawnEmber(sequence([0.2, 0.5]), 400, 800, true)
    const startY = ember.y
    advanceEmber(ember, 10)
    expect(ember.y).toBeCloseTo(startY - ember.riseSpeed * EMBER_MAX_STEP)
  })

  it('bị gỡ khi bay khỏi mép trên', () => {
    const ember = spawnEmber(sequence([0.2, 0.5]), 400, 800, true)
    expect(isEmberGone(ember, 400)).toBe(false)
    ember.y = -200
    expect(isEmberGone(ember, 400)).toBe(true)
  })
})

describe('emberOpacity', () => {
  it('mờ dần khi tới gần mép trên', () => {
    const ember = spawnEmber(sequence([0.2, 0.5]), 400, 1000, true)
    ember.flip = 0
    ember.y = 500
    expect(emberOpacity(ember, 1000)).toBeCloseTo(ember.alpha)
    ember.y = 90
    expect(emberOpacity(ember, 1000)).toBeCloseTo(ember.alpha * 0.5)
    ember.y = -10
    expect(emberOpacity(ember, 1000)).toBe(0)
  })
})

describe('độ sâu', () => {
  it('hạt gần nhòe thì to và mờ hơn hạt xa nét', () => {
    const near = spawnEmber(sequence([0.2, 0.5, 0.01, 0.5]), 400, 800, true)
    const far = spawnEmber(sequence([0.2, 0.5, 0.9, 0.5]), 400, 800, true)
    expect(near.focus).toBe('bokeh')
    expect(far.focus).toBe('sharp')
    expect(near.size).toBeGreaterThan(far.size * 2)
    expect(near.alpha).toBeLessThan(far.alpha)
    expect(near.riseSpeed).toBeGreaterThan(far.riseSpeed)
  })

  it('có đủ ba mức nét, nhiều nhất là hạt xa nét', () => {
    const counts = { sharp: 0, soft: 0, bokeh: 0 }
    for (let i = 0; i < 2000; i += 1) {
      counts[spawnEmber(Math.random, 400, 800, true).focus] += 1
    }
    expect(counts.bokeh).toBeGreaterThan(0)
    expect(counts.soft).toBeGreaterThan(counts.bokeh)
    expect(counts.sharp).toBeGreaterThan(counts.soft)
  })
})

describe('emberFlipWidth', () => {
  it('lật nghiêng thì hẹp lại nhưng không biến mất', () => {
    const ember = spawnEmber(sequence([0.2, 0.5]), 400, 800, true)
    ember.flip = 0
    expect(emberFlipWidth(ember)).toBeCloseTo(1)
    ember.flip = Math.PI / 2
    expect(emberFlipWidth(ember)).toBeGreaterThan(0.1)
    expect(emberFlipWidth(ember)).toBeLessThan(0.2)
  })
})

describe('fitEmbers', () => {
  it('giữ hạt cũ khi đổi cỡ màn, chỉ thêm hoặc bớt phần chênh', () => {
    const spawn = () => spawnEmber(Math.random, 400, 800, true)
    const first = fitEmbers([], 3, spawn)
    expect(first).toHaveLength(3)
    const grown = fitEmbers(first, 5, spawn)
    expect(grown.slice(0, 3)).toEqual(first)
    expect(grown).toHaveLength(5)
    expect(fitEmbers(grown, 2, spawn)).toEqual(first.slice(0, 2))
  })
})
