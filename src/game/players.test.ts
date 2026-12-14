import { describe, expect, it } from 'vitest'
import { lobbyPlayer } from '../test/fixtures'
import { UNKNOWN_PLAYER, formatClock, playerDirectory } from './players'

describe('playerDirectory', () => {
  const directory = playerDirectory([lobbyPlayer(0), lobbyPlayer(1)])

  it('tra tên và ghế theo id', () => {
    expect(directory.name('player-1')).toBe('Người 2')
    expect(directory.names(['player-1', 'player-0'])).toBe('Người 2, Người 1')
    expect(directory.seat('player-1')).toBe(1)
  })

  it('id lạ hoặc null thì trả tên mặc định', () => {
    expect(directory.name('lạ')).toBe(UNKNOWN_PLAYER)
    expect(directory.name(null)).toBe(UNKNOWN_PLAYER)
  })
})

describe('formatClock', () => {
  it('làm tròn lên theo giây, dạng phút:giây', () => {
    expect(formatClock(0)).toBe('0:00')
    expect(formatClock(1)).toBe('0:01')
    expect(formatClock(25_000)).toBe('0:25')
    expect(formatClock(180_000)).toBe('3:00')
    expect(formatClock(-5)).toBe('0:00')
  })
})
