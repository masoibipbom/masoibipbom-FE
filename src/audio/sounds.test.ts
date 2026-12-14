import { describe, expect, it } from 'vitest'
import { MUSIC_DUCK, MUSIC_VOLUME, SFX_TONES, musicMix, sfxKindFor } from './sounds'

describe('tiếng bấm', () => {
  it('chọn tiếng theo kiểu nút', () => {
    expect(sfxKindFor('primary')).toBe('confirm')
    expect(sfxKindFor('danger')).toBe('danger')
    expect(sfxKindFor('secondary')).toBe('tap')
    expect(sfxKindFor(undefined)).toBe('tap')
  })

  it('mọi tiếng đều ngắn và nhỏ', () => {
    for (const tones of Object.values(SFX_TONES)) {
      expect(tones.length).toBeGreaterThan(0)
      for (const tone of tones) {
        expect(tone.durationSecs).toBeLessThanOrEqual(0.25)
        expect(tone.gain).toBeLessThanOrEqual(0.2)
      }
    }
  })
})

describe('musicMix', () => {
  it('tắt tiếng thì im cả hai bản', () => {
    expect(musicMix('day', false, false)).toEqual({ night: 0, day: 0 })
  })

  it('chỉ bản đang dùng có tiếng, nhỏ lại khi chiếu cutscene', () => {
    expect(musicMix('night', true, false)).toEqual({ night: MUSIC_VOLUME, day: 0 })
    expect(musicMix('day', true, true)).toEqual({ night: 0, day: MUSIC_VOLUME * MUSIC_DUCK })
  })
})
