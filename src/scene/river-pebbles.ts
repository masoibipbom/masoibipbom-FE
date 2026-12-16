import { RIVER_HALF_WIDTH, riverCenterZ } from './forest-layout'
import { seededRandom, type Scatter } from './layout'

const SEED = 20261218
const COUNT = 130
const REACH = 24

export function riverPebbles(): Scatter[] {
  const random = seededRandom(SEED)
  return Array.from({ length: COUNT }, (_, index) => {
    const x = (random() * 2 - 1) * REACH
    const side = index % 2 === 0 ? 1 : -1
    return {
      x,
      z: riverCenterZ(x) + side * (RIVER_HALF_WIDTH - 0.08 + random() ** 2 * 0.7),
      rotation: random() * Math.PI * 2,
      scale: 0.06 + random() ** 2 * 0.14,
      variant: 0,
    }
  })
}
