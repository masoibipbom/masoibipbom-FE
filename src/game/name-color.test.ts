import { describe, expect, it } from 'vitest'
import type { KnowledgeView } from '../protocol/generated/KnowledgeView'
import { COUPLE_COLOR, PACK_COLOR, nameColor } from './name-color'

const NOTHING: KnowledgeView = {
  seer_results: [],
  wolf_team: [],
  witch: null,
  guard_last_target: null,
  cupid_pair: null,
  elder_bitten: null,
  charmed: [],
}

describe('nameColor', () => {
  it('Cupid thấy cả hai người trong cặp đôi màu hồng', () => {
    const cupid = {
      lover_id: null,
      knowledge: { ...NOTHING, cupid_pair: ['a', 'b'] as [string, string] },
    }
    expect(nameColor(cupid, 'a')).toBe(COUPLE_COLOR)
    expect(nameColor(cupid, 'b')).toBe(COUPLE_COLOR)
    expect(nameColor(cupid, 'c')).toBeUndefined()
  })

  it('Sói thấy đồng bọn màu đỏ', () => {
    const wolf = { lover_id: null, knowledge: { ...NOTHING, wolf_team: ['b'] } }
    expect(nameColor(wolf, 'b')).toBe(PACK_COLOR)
    expect(nameColor(wolf, 'a')).toBeUndefined()
  })

  it('người yêu thấy tên nhau màu hồng, kể cả khi người đó cũng là đồng bọn Sói', () => {
    expect(nameColor({ lover_id: 'b', knowledge: NOTHING }, 'b')).toBe(COUPLE_COLOR)
    expect(nameColor({ lover_id: 'b', knowledge: NOTHING }, 'a')).toBeUndefined()
    const wolf = { lover_id: 'b', knowledge: { ...NOTHING, wolf_team: ['b', 'c'] } }
    expect(nameColor(wolf, 'b')).toBe(COUPLE_COLOR)
    expect(nameColor(wolf, 'c')).toBe(PACK_COLOR)
  })

  it('người khác, quản trò và lúc ở phòng chờ không thấy màu nào', () => {
    expect(nameColor({ lover_id: null, knowledge: NOTHING }, 'a')).toBeUndefined()
    expect(nameColor({ lover_id: null, knowledge: null }, 'a')).toBeUndefined()
    expect(nameColor(undefined, 'a')).toBeUndefined()
  })
})
