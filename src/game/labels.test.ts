import { describe, expect, it } from 'vitest'

import { ROLE_NAMES, TURNED_ROLE_NAME, roleName } from './labels'

describe('roleName', () => {
  it('marks a turned Bán sói', () => {
    expect(roleName('half_wolf', true)).toBe('Bán sói (đã hóa Sói)')
    expect(roleName('half_wolf', true)).toBe(TURNED_ROLE_NAME)
  })

  it('keeps the plain name when not turned', () => {
    expect(roleName('half_wolf', false)).toBe('Bán sói')
    expect(roleName('seer', true)).toBe(ROLE_NAMES.seer)
  })
})
