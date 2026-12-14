export const CHARACTER_MODELS = [
  'character-female-a',
  'character-male-a',
  'character-female-b',
  'character-male-b',
  'character-female-c',
  'character-male-c',
  'character-female-d',
  'character-male-d',
  'character-female-e',
  'character-male-e',
  'character-female-f',
  'character-male-f',
  'character-male-g',
] as const

export type CharacterModel = (typeof CHARACTER_MODELS)[number]

export function characterForSeat(seat: number): CharacterModel {
  const index =
    ((seat % CHARACTER_MODELS.length) + CHARACTER_MODELS.length) % CHARACTER_MODELS.length
  return CHARACTER_MODELS[index] ?? CHARACTER_MODELS[0]
}

export function characterUrl(model: CharacterModel): string {
  return `/models/characters/${model}.glb`
}
