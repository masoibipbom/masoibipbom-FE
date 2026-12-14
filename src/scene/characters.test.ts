import { describe, expect, it } from 'vitest'
import { CHARACTER_MODELS, characterForSeat, characterUrl } from './characters'

describe('characterForSeat', () => {
  it('gives every seat of a 13 player room a different character', () => {
    const models = new Set(Array.from({ length: 13 }, (_, seat) => characterForSeat(seat)))
    expect(models.size).toBe(CHARACTER_MODELS.length)
  })

  it('wraps around after the last character', () => {
    expect(characterForSeat(13)).toBe(characterForSeat(0))
    expect(characterForSeat(14)).toBe(characterForSeat(1))
  })
})

describe('characterUrl', () => {
  it('points into public/models/characters', () => {
    expect(characterUrl('character-male-a')).toBe('/models/characters/character-male-a.glb')
  })
})
