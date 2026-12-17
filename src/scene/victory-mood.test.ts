import { describe, expect, it } from 'vitest'
import { victoryMood } from './victory-mood'

describe('victoryMood', () => {
  it('chỉ đổi không khí khi đã hết ván và server đã gửi kết quả', () => {
    const result = { winner: 'werewolves', winners: ['a'] } as const
    expect(victoryMood(undefined)).toBeNull()
    expect(victoryMood({ kind: 'vote', result: { ...result, winners: ['a'] } })).toBeNull()
    expect(victoryMood({ kind: 'game_over', result: null })).toBeNull()
    expect(victoryMood({ kind: 'game_over', result: { ...result, winners: ['a'] } })).toBe(
      'werewolves',
    )
  })

  it('không ai thắng cũng có không khí riêng', () => {
    expect(victoryMood({ kind: 'game_over', result: { winner: null, winners: [] } })).toBe('none')
  })
})
