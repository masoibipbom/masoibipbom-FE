import type { PaletteKey } from './palette'

export type Species = 'cow' | 'horse' | 'chicken'

export type Animal = {
  readonly x: number
  readonly z: number
  readonly rotation: number
  readonly scale: number
  readonly phase: number
  readonly coat: readonly [PaletteKey, PaletteKey, number]
}

export type AnimalPose = {
  readonly x: number
  readonly z: number
  readonly rotation: number
  readonly nod: number
}

type Spot = readonly [x: number, z: number, rotation: number, scale: number]

const COATS: Readonly<Record<Species, readonly Animal['coat'][]>> = {
  cow: [
    ['moonlight', 'sunrise', 0.3],
    ['dawn', 'wood', 0.55],
    ['moonlight', 'mist', 0.3],
  ],
  horse: [
    ['wood', 'dawn', 0.25],
    ['mist', 'moonlight', 0.5],
    ['wood', 'stone-dark', 0.3],
  ],
  chicken: [
    ['moonlight', 'sunrise', 0.3],
    ['dawn', 'wood', 0.4],
    ['sunrise', 'amber', 0.4],
  ],
}

const SPOTS: Readonly<Record<Species, readonly Spot[]>> = {
  cow: [
    [-4.6, 11.4, 0.7, 1],
    [-1.4, 14.2, -1.3, 1.08],
    [-7.8, 14.4, 2.2, 0.95],
    [2.6, 12, 2.7, 1],
    [-3.6, 17.2, 0.2, 1.05],
    [-1.9, 11.2, 1.6, 0.62],
  ],
  horse: [
    [7.2, 12.2, -0.9, 1],
    [9.6, 14.8, -2.4, 1.05],
    [5.4, 16.2, 1.2, 1],
    [8.7, 10.4, 0.4, 0.66],
  ],
  chicken: [
    [0.6, 9, 0, 1],
    [1.9, 8.6, 2, 0.9],
    [1.2, 10.1, 4, 1],
    [-6.6, 7.6, 1, 1],
    [-7.6, 8.8, 3, 0.95],
    [-5.6, 8.9, 5, 0.55],
    [-6.5, 9.5, 0.5, 0.55],
    [3.6, 8.4, 2.6, 1],
    [4.6, 9.4, 4.4, 0.9],
  ],
}

export const HERD: Readonly<Record<Species, readonly Animal[]>> = {
  cow: animals('cow'),
  horse: animals('horse'),
  chicken: animals('chicken'),
}

const GRAZE_SECS = 11
const GRAZE_SHARE = 0.68
const GRAZE_EASE = 0.1
const CHICKEN_SECS = 4.6
const CHICKEN_STROLL = 0.5
const CHICKEN_TURN = 1.25
export const CHICKEN_RANGE = 0.42

function animals(species: Species): Animal[] {
  return SPOTS[species].map(([x, z, rotation, scale], index) => ({
    x,
    z,
    rotation,
    scale,
    phase: (index * 0.37) % 1,
    coat: COATS[species][index % COATS[species].length] ?? COATS[species][0] ?? ['wood', 'mist', 0],
  }))
}

function ease(t: number): number {
  const clamped = Math.min(1, Math.max(0, t))
  return clamped * clamped * (3 - 2 * clamped)
}

function grazing(animal: Animal, elapsedSecs: number): AnimalPose {
  const cycle = (elapsedSecs / GRAZE_SECS + animal.phase) % 1
  const down = ease(cycle / GRAZE_EASE) * (1 - ease((cycle - GRAZE_SHARE) / GRAZE_EASE))
  const nibble = Math.sin(elapsedSecs * 3.1 + animal.phase * 9) * 0.05 * down
  return {
    x: animal.x,
    z: animal.z,
    rotation: animal.rotation + Math.sin(elapsedSecs * 0.21 + animal.phase * 7) * 0.05,
    nod: Math.min(1, Math.max(0, down * 0.95 + nibble)),
  }
}

function pecking(animal: Animal, elapsedSecs: number): AnimalPose {
  const cycle = elapsedSecs / CHICKEN_SECS + animal.phase
  const step = Math.floor(cycle)
  const share = cycle - step
  const angle = animal.rotation + (step + ease(share / CHICKEN_STROLL)) * CHICKEN_TURN
  const resting = Math.max(0, (share - CHICKEN_STROLL) / (1 - CHICKEN_STROLL))
  const peck = Math.max(0, Math.sin(resting * Math.PI * 6)) * Math.sin(resting * Math.PI)
  return {
    x: animal.x + CHICKEN_RANGE * Math.cos(angle),
    z: animal.z + CHICKEN_RANGE * Math.sin(angle),
    rotation: -angle,
    nod: peck,
  }
}

export function animalPose(species: Species, animal: Animal, elapsedSecs: number): AnimalPose {
  return species === 'chicken' ? pecking(animal, elapsedSecs) : grazing(animal, elapsedSecs)
}

export function nearHerd(x: number, z: number, margin: number): boolean {
  return [...HERD.cow, ...HERD.horse, ...HERD.chicken].some(
    (animal) => Math.hypot(animal.x - x, animal.z - z) < margin,
  )
}
