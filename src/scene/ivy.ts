import { BufferGeometry, Float32BufferAttribute } from 'three'
import { type Prop, seededRandom } from './layout'

const SEED = 20261229
const WALL_FACE = 0.512
const VINES = 3
const STEPS = 13
const LOW = 0.02
const HIGH = 0.98
const EAVE_STEPS = 6

export type IvyLeaf = {
  readonly x: number
  readonly y: number
  readonly z: number
  readonly facing: number
  readonly roll: number
  readonly scale: number
  readonly variant: number
}

export function ivyLeaves(houses: readonly Prop[]): IvyLeaf[] {
  const random = seededRandom(SEED)
  return houses.flatMap((house) => {
    const side = random() < 0.5 ? -1 : 1
    const leaves: IvyLeaf[] = []
    const add = (across: number, height: number, turn: number, size: number) => {
      const facing = house.rotation + turn
      const localX = Math.sin(turn) * WALL_FACE + Math.cos(turn) * across
      const localZ = Math.cos(turn) * WALL_FACE - Math.sin(turn) * across
      const cos = Math.cos(house.rotation)
      const sin = Math.sin(house.rotation)
      leaves.push({
        x: house.x + (localX * cos + localZ * sin) * house.scale,
        y: height * house.scale,
        z: house.z + (localZ * cos - localX * sin) * house.scale,
        facing,
        roll: (random() - 0.5) * 1.6,
        scale: size * (0.75 + random() * 0.5),
        variant: Math.floor(random() * 4),
      })
    }
    const sideTurn = (side * Math.PI) / 2
    const corner = -side * 0.44
    for (let vine = 0; vine < VINES; vine += 1) {
      let across = corner + side * vine * 0.07
      const top = LOW + (HIGH - LOW) * (1 - vine * 0.24)
      for (let step = 0; step < STEPS; step += 1) {
        const share = step / (STEPS - 1)
        across += (random() - 0.5) * 0.06
        across = Math.min(0.48, Math.max(-0.48, across))
        add(across, LOW + (top - LOW) * share, sideTurn, 1.15 - share * 0.35)
      }
    }
    for (let step = 0; step < EAVE_STEPS; step += 1) {
      add(corner + side * (0.1 + step * 0.07), HIGH - random() * 0.12, sideTurn, 0.9)
    }
    for (let step = 0; step < STEPS; step += 1) {
      const share = step / (STEPS - 1)
      add(side * (0.47 - random() * 0.035), LOW + (HIGH - LOW) * share, 0, 0.95 - share * 0.25)
    }
    return leaves
  })
}

export function createIvyGeometry(): BufferGeometry {
  const positions: number[] = []
  for (const [x, y, turn, lift] of [
    [0, 0, 0, 0.02],
    [0.08, 0.06, 1.1, 0.035],
    [-0.08, 0.05, -1, 0.03],
    [0.03, 0.12, 2.6, 0.045],
    [-0.05, -0.07, -0.4, 0.04],
  ] as const) {
    const cos = Math.cos(turn)
    const sin = Math.sin(turn)
    const corner = (across: number, down: number, out: number) =>
      [x + across * cos - down * sin, y + across * sin + down * cos, lift + out] as const
    const stem = corner(0, 0.07, -0.015)
    const left = corner(-0.065, 0.01, 0.005)
    const right = corner(0.065, 0.01, 0.005)
    const tip = corner(0, -0.09, 0.025)
    positions.push(...stem, ...left, ...tip, ...stem, ...tip, ...right)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  return geometry
}
