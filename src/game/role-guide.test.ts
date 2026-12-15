import { describe, expect, it } from 'vitest'
import { ROLE_NAMES } from './labels'
import { GUIDE_ROLES, ROLE_GUIDE } from './role-guide'

describe('GUIDE_ROLES', () => {
  it('có đủ mọi vai, mỗi vai một lần', () => {
    expect([...GUIDE_ROLES].sort()).toEqual(Object.keys(ROLE_NAMES).sort())
  })
})

describe('ROLE_GUIDE', () => {
  it('chỉ Sói thuộc phe Sói và chỉ Gã hề chơi một mình', () => {
    const inCamp = (camp: string) => GUIDE_ROLES.filter((role) => ROLE_GUIDE[role].camp === camp)
    expect(inCamp('werewolves')).toEqual(['werewolf'])
    expect(inCamp('solo')).toEqual(['jester'])
  })

  it('các lưu ý của một vai không trùng nhau', () => {
    for (const role of GUIDE_ROLES) {
      const { notes } = ROLE_GUIDE[role]
      expect(notes.length).toBeGreaterThan(0)
      expect(new Set(notes).size).toBe(notes.length)
    }
  })
})
