import { describe, expect, it } from 'vitest'
import { lobbyPlayer } from '../test/fixtures'
import {
  NUMBER_LIMITS,
  countPlayers,
  formatSeconds,
  roleSetupText,
  roleSetupWarning,
  stepNumber,
  wolfLimit,
} from './settings'

describe('stepNumber', () => {
  it('moves by the step and stays inside the limit', () => {
    expect(stepNumber(25, NUMBER_LIMITS.night_step_secs, 1)).toBe(30)
    expect(stepNumber(120, NUMBER_LIMITS.night_step_secs, 1)).toBe(120)
    expect(stepNumber(5, NUMBER_LIMITS.max_players, -1)).toBe(5)
  })
})

describe('formatSeconds', () => {
  it('reads naturally in Vietnamese', () => {
    expect(formatSeconds(25)).toBe('25 giây')
    expect(formatSeconds(180)).toBe('3 phút')
    expect(formatSeconds(90)).toBe('1 phút 30 giây')
  })
})

describe('countPlayers', () => {
  it('leaves out the spectating moderator', () => {
    const players = [
      lobbyPlayer(0, { is_host: true, is_spectator: true }),
      lobbyPlayer(1),
      lobbyPlayer(2, { connected: false }),
    ]
    expect(countPlayers(players)).toBe(2)
  })
})

describe('roleSetupText', () => {
  const roles = {
    seer: true,
    guard: true,
    witch: false,
    hunter: false,
    cupid: false,
    half_wolf: false,
    fool: false,
    traitor: false,
    bear_tamer: false,
    elder: false,
    piper: false,
    beast_hunter: false,
    headhunter: false,
    detective: false,
  }

  it('lists wolves, enabled specials and villagers', () => {
    expect(roleSetupText({ wolves: 1, max_wolves: 2, villagers: 2, valid: true }, roles)).toBe(
      '1 Sói · Tiên tri · Bảo vệ · 2 Dân',
    )
  })

  it('omits villagers when the setup is invalid', () => {
    expect(roleSetupText({ wolves: 1, max_wolves: 2, villagers: 0, valid: false }, roles)).toBe(
      '1 Sói · Tiên tri · Bảo vệ',
    )
  })

  it('names Bán sói when it is enabled', () => {
    expect(
      roleSetupText(
        { wolves: 1, max_wolves: 2, villagers: 1, valid: true },
        { ...roles, half_wolf: true },
      ),
    ).toBe('1 Sói · Tiên tri · Bảo vệ · Bán sói · 1 Dân')
  })

  it('names Gã hề when it is enabled', () => {
    expect(
      roleSetupText(
        { wolves: 1, max_wolves: 2, villagers: 1, valid: true },
        { ...roles, fool: true },
      ),
    ).toBe('1 Sói · Tiên tri · Bảo vệ · Gã hề · 1 Dân')
  })

  it('names Kẻ phản bội, Người nuôi gấu and Già làng when they are enabled', () => {
    expect(
      roleSetupText(
        { wolves: 1, max_wolves: 2, villagers: 1, valid: true },
        { ...roles, traitor: true, bear_tamer: true, elder: true },
      ),
    ).toBe('1 Sói · Tiên tri · Bảo vệ · Kẻ phản bội · Người nuôi gấu · Già làng · 1 Dân')
  })

  it('names Kẻ thổi sáo when it is enabled', () => {
    expect(
      roleSetupText(
        { wolves: 1, max_wolves: 2, villagers: 1, valid: true },
        { ...roles, piper: true },
      ),
    ).toBe('1 Sói · Tiên tri · Bảo vệ · Kẻ thổi sáo · 1 Dân')
  })

  it('names Thợ săn and Thợ săn quái thú apart', () => {
    expect(
      roleSetupText(
        { wolves: 1, max_wolves: 2, villagers: 1, valid: true },
        { ...roles, hunter: true, beast_hunter: true },
      ),
    ).toBe('1 Sói · Tiên tri · Bảo vệ · Thợ săn · Thợ săn quái thú · 1 Dân')
  })

  it('names Thợ săn người when it is enabled', () => {
    expect(
      roleSetupText(
        { wolves: 1, max_wolves: 2, villagers: 1, valid: true },
        { ...roles, headhunter: true },
      ),
    ).toBe('1 Sói · Tiên tri · Bảo vệ · Thợ săn người · 1 Dân')
  })

  it('names Thám tử when it is enabled', () => {
    expect(
      roleSetupText(
        { wolves: 1, max_wolves: 2, villagers: 1, valid: true },
        { ...roles, detective: true },
      ),
    ).toBe('1 Sói · Tiên tri · Bảo vệ · Thám tử · 1 Dân')
  })
})

describe('số Sói', () => {
  const setup = { wolves: 2, max_wolves: 2, villagers: 1, valid: true }

  it('chỉnh trong khoảng 1 tới mức tối đa server gửi', () => {
    expect(stepNumber(1, wolfLimit(setup), 1)).toBe(2)
    expect(stepNumber(2, wolfLimit(setup), 1)).toBe(2)
    expect(stepNumber(1, wolfLimit(setup), -1)).toBe(1)
    expect(stepNumber(4, wolfLimit(setup), -1)).toBe(2)
  })

  it('cảnh báo đúng lý do bộ vai không hợp lệ', () => {
    expect(roleSetupWarning(setup)).toBeNull()
    expect(roleSetupWarning({ ...setup, wolves: 3, valid: false })).toContain('tối đa 2 Sói')
    expect(roleSetupWarning({ ...setup, villagers: 0, valid: false })).toContain('Dân')
  })
})
