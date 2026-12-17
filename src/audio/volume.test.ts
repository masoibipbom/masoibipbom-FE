import { describe, expect, it } from 'vitest'
import { volumeGain } from './audio-engine'
import { DEFAULT_VOLUMES, VOLUME_KEY, clampVolume, readVolumes, saveVolumes } from './volume'

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
  }
}

describe('readVolumes', () => {
  it('mặc định 100% khi chưa lưu, lưu hỏng hay không có bộ nhớ', () => {
    expect(readVolumes(memoryStorage())).toEqual(DEFAULT_VOLUMES)
    expect(readVolumes(memoryStorage({ [VOLUME_KEY]: '{hỏng' }))).toEqual(DEFAULT_VOLUMES)
    expect(readVolumes(memoryStorage({ [VOLUME_KEY]: '7' }))).toEqual(DEFAULT_VOLUMES)
    expect(readVolumes(null)).toEqual(DEFAULT_VOLUMES)
  })

  it('đọc lại giá trị đã lưu, mục thiếu thì lấy mặc định', () => {
    const storage = memoryStorage()
    saveVolumes(storage, { music: 0.4, sfx: 0 })
    expect(readVolumes(storage)).toEqual({ music: 0.4, sfx: 0 })
    expect(readVolumes(memoryStorage({ [VOLUME_KEY]: '{"music":0.25}' }))).toEqual({
      music: 0.25,
      sfx: 1,
    })
  })
})

describe('clampVolume', () => {
  it('giữ trong 0–1 và làm tròn theo bước 5%', () => {
    expect(clampVolume(1.4)).toBe(1)
    expect(clampVolume(-2)).toBe(0)
    expect(clampVolume(0.43)).toBeCloseTo(0.45)
    expect(clampVolume(Number.NaN)).toBe(1)
  })
})

describe('volumeGain', () => {
  it('đi theo đường cong bình phương để nghe đều tay', () => {
    expect(volumeGain(1)).toBe(1)
    expect(volumeGain(0.5)).toBe(0.25)
    expect(volumeGain(0)).toBe(0)
    expect(volumeGain(3)).toBe(1)
  })
})
