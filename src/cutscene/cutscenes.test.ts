import { describe, expect, it } from 'vitest'
import { CUTSCENE_IDS, cutsceneUrl, shouldFadeOut } from './cutscenes'

const PUBLIC_FILES = Object.keys(import.meta.glob('../../public/cutscenes/*.mp4')).map((path) =>
  path.replace('../../public', ''),
)

describe('cutscenes', () => {
  it('đủ 12 cutscene của giao thức, không trùng', () => {
    expect(CUTSCENE_IDS).toHaveLength(12)
    expect(new Set(CUTSCENE_IDS).size).toBe(12)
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
