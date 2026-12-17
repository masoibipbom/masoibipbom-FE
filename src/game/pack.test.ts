import { describe, expect, it } from 'vitest'
import { lobbyPlayer } from '../test/fixtures'
import { biterNames, packNames } from './pack'
import { playerDirectory } from './players'

const directory = playerDirectory([lobbyPlayer(0), lobbyPlayer(1), lobbyPlayer(2)])
const ids = ['player-0', 'player-1', 'player-2']
const wolfRoles = { 'player-0': 'alpha_wolf', 'player-1': 'wolf_shaman' } as const

describe('packNames', () => {
  it('ghi vai cạnh Sói Đầu Đàn và Sói Pháp Sư, Sói thường chỉ có tên', () => {
    expect(packNames(ids, wolfRoles, directory)).toBe(
      'Người 1 (Sói Đầu Đàn), Người 2 (Sói Pháp Sư), Người 3',
    )
    expect(packNames(ids, {}, directory)).toBe('Người 1, Người 2, Người 3')
  })
})

describe('biterNames', () => {
  it('chỉ ghi x2 cạnh Sói Đầu Đàn', () => {
    expect(biterNames(ids, wolfRoles, directory)).toBe('Người 1 (x2), Người 2, Người 3')
  })
})
