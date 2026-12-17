import { describe, expect, it } from 'vitest'
import type { PhaseView } from '../protocol/generated/PhaseView'
import { lobbyState } from '../test/fixtures'
import { CUTSCENE_IDS, cutsceneCaption, cutsceneUrl, shouldFadeOut } from './cutscenes'

function phase(overrides: Partial<PhaseView>): PhaseView {
  return { ...lobbyState(40).phase, ...overrides }
}

const PUBLIC_FILES = Object.keys(import.meta.glob('../../public/cutscenes/*.mp4')).map((path) =>
  path.replace('../../public', ''),
)

describe('cutscenes', () => {
  it('đủ 16 cutscene của giao thức, không trùng', () => {
    expect(CUTSCENE_IDS).toHaveLength(16)
    expect(new Set(CUTSCENE_IDS).size).toBe(16)
  })

  it('mỗi cutscene có file video trong public/', () => {
    expect([...PUBLIC_FILES].sort()).toEqual(CUTSCENE_IDS.map(cutsceneUrl).sort())
  })
})

describe('shouldFadeOut', () => {
  it('mờ dần trong khoảng cuối video, bỏ qua khi chưa biết thời lượng', () => {
    expect(shouldFadeOut(9.3, 10, 0.6)).toBe(false)
    expect(shouldFadeOut(9.4, 10, 0.6)).toBe(true)
    expect(shouldFadeOut(10, 10, 0.6)).toBe(true)
    expect(shouldFadeOut(0, Number.NaN, 0.6)).toBe(false)
    expect(shouldFadeOut(0, Number.POSITIVE_INFINITY, 0.6)).toBe(false)
  })
})

describe('cutsceneCaption', () => {
  it('video đêm xuống ghi số đêm lấy từ state', () => {
    expect(cutsceneCaption('night_falls', phase({ kind: 'night', night: 1 }))).toBe('Đêm thứ 1')
    expect(cutsceneCaption('night_falls', phase({ kind: 'night', night: 3 }))).toBe('Đêm thứ 3')
  })

  it('không có chữ khi state chưa sang đêm, thiếu số đêm hoặc là video khác', () => {
    expect(cutsceneCaption('night_falls', null)).toBeNull()
    expect(cutsceneCaption('night_falls', phase({ kind: 'vote', night: null }))).toBeNull()
    expect(cutsceneCaption('night_falls', phase({ kind: 'night', night: null }))).toBeNull()
    expect(cutsceneCaption('lynch', phase({ kind: 'night', night: 2 }))).toBeNull()
  })
})
