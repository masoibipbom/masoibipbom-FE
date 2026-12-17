import { describe, expect, it } from 'vitest'
import {
  GRAPHICS_KEY,
  GRAPHICS_LEVELS,
  QUALITY_PROFILES,
  qualityAt,
  readQuality,
  saveQuality,
  thinned,
} from './graphics-quality'

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
  }
}

describe('readQuality', () => {
  it('mặc định là Cao khi chưa lưu, lưu sai hay không có bộ nhớ', () => {
    expect(readQuality(memoryStorage())).toBe('high')
    expect(readQuality(memoryStorage({ [GRAPHICS_KEY]: 'ultra' }))).toBe('high')
    expect(readQuality(null)).toBe('high')
  })

  it('đọc lại mọi nấc đã lưu', () => {
    for (const level of GRAPHICS_LEVELS) {
      const storage = memoryStorage()
      saveQuality(storage, level)
      expect(readQuality(storage)).toBe(level)
    }
  })

  it('đọc lại Thấp đã lưu', () => {
    const storage = memoryStorage()
    saveQuality(storage, 'low')
    expect(readQuality(storage)).toBe('low')
  })

  it('không ném lỗi khi bộ nhớ bị chặn', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
    }
    expect(readQuality(blocked)).toBe('high')
    expect(() => saveQuality(blocked, 'low')).not.toThrow()
  })
})

describe('QUALITY_PROFILES', () => {
  const weight = (level: (typeof GRAPHICS_LEVELS)[number]) => {
    const profile = QUALITY_PROFILES[level]
    return [
      profile.maxPixelRatio,
      profile.sunShadowMap,
      profile.undergrowthShare,
      Number(profile.sunShadow),
      Number(profile.fireShadow),
      Number(profile.postEffects),
      Number(profile.bloom),
      Number(profile.smaa),
    ]
  }

  it('mỗi nấc không nặng hơn nấc trên ở mục nào', () => {
    GRAPHICS_LEVELS.slice(1).forEach((level, index) => {
      const lower = weight(GRAPHICS_LEVELS[index] ?? level)
      weight(level).forEach((value, item) => {
        expect(lower[item]).toBeLessThanOrEqual(value)
      })
    })
  })

  it('Rất thấp tắt mọi bóng đổ và hậu kỳ', () => {
    const { very_low: lowest } = QUALITY_PROFILES
    expect([lowest.sunShadow, lowest.fireShadow, lowest.postEffects]).toEqual([false, false, false])
  })
})

describe('qualityAt', () => {
  it('đổi vị trí thanh kéo sang nấc, giữ trong khoảng', () => {
    expect(qualityAt(0)).toBe('very_low')
    expect(qualityAt(2)).toBe('medium')
    expect(qualityAt(3)).toBe('high')
    expect(qualityAt(9)).toBe('high')
    expect(qualityAt(-1)).toBe('very_low')
    expect(qualityAt(Number.NaN)).toBe('high')
  })
})

describe('thinned', () => {
  const items = Array.from({ length: 10 }, (_, index) => index)

  it('giữ nguyên khi tỉ lệ là 1', () => {
    expect(thinned(items, 1)).toBe(items)
  })

  it('lấy cách một khi tỉ lệ là 0,5', () => {
    expect(thinned(items, 0.5)).toEqual([0, 2, 4, 6, 8])
  })
})
