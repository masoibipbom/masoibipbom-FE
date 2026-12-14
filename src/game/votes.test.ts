import { describe, expect, it } from 'vitest'
import { tallyVotes } from './votes'

const SEATS: Record<string, number> = { a: 0, b: 1, c: 2, d: 3 }
const seatOf = (id: string) => SEATS[id] ?? 99

describe('tallyVotes', () => {
  it('gom người vote theo mục tiêu, xếp theo ghế', () => {
    const tally = tallyVotes({ d: 'a', b: 'a', c: null, a: 'b' }, seatOf)
    expect(tally.byTarget.get('a')).toEqual(['b', 'd'])
    expect(tally.byTarget.get('b')).toEqual(['a'])
    expect(tally.byTarget.has('c')).toBe(false)
    expect(tally.abstained).toEqual(['c'])
  })

  it('không có phiếu thì rỗng', () => {
    const tally = tallyVotes(null, seatOf)
    expect(tally.byTarget.size).toBe(0)
    expect(tally.abstained).toEqual([])
  })
})
