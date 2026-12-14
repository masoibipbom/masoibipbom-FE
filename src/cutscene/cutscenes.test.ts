import { describe, expect, it } from 'vitest'
import { CUTSCENE_IDS, cutsceneUrl } from './cutscenes'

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
