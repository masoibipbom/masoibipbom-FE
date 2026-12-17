import { describe, expect, it } from 'vitest'
import { ROLE_NAMES } from './labels'
import { GUIDE_ROLES, ROLES_LOSING_POWER, ROLE_GUIDE, isWolfRole } from './role-guide'

describe('GUIDE_ROLES', () => {
  it('có đủ mọi vai, mỗi vai một lần', () => {
    expect([...GUIDE_ROLES].sort()).toEqual(Object.keys(ROLE_NAMES).sort())
  })
})

describe('ROLE_GUIDE', () => {
  it('chỉ ba vai Sói và Kẻ phản bội thuộc phe Sói, chỉ Gã hề, Kẻ thổi sáo và Thợ săn người chơi một mình', () => {
    const inCamp = (camp: string) => GUIDE_ROLES.filter((role) => ROLE_GUIDE[role].camp === camp)
    expect(inCamp('werewolves')).toEqual(['werewolf', 'alpha_wolf', 'wolf_shaman', 'traitor'])
    expect(GUIDE_ROLES.filter(isWolfRole)).toEqual(['werewolf', 'alpha_wolf', 'wolf_shaman'])
    expect(inCamp('solo')).toEqual(['fool', 'piper', 'headhunter'])
  })

  it('các lưu ý của một vai không trùng nhau', () => {
    for (const role of GUIDE_ROLES) {
      const { notes } = ROLE_GUIDE[role]
      expect(notes.length).toBeGreaterThan(0)
      expect(new Set(notes).size).toBe(notes.length)
    }
  })
})

describe('ROLES_LOSING_POWER', () => {
  it('chỉ gồm vai phe Dân có năng lực, không có Cupid, Bán sói hay Già làng', () => {
    for (const role of ROLES_LOSING_POWER) {
      expect(ROLE_GUIDE[role].camp).toBe('village')
    }
    expect(ROLES_LOSING_POWER.has('priest')).toBe(true)
    expect(ROLES_LOSING_POWER.has('cupid')).toBe(false)
    expect(ROLES_LOSING_POWER.has('half_wolf')).toBe(false)
    expect(ROLES_LOSING_POWER.has('elder')).toBe(false)
  })
})
