import { seededRandom } from './layout'

export type Cobble = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
  readonly tone: number
}

export const COBBLE_COLUMNS = 9
export const COBBLE_ROWS = 12
const GAP = 0.1
const JITTER = 0.08

export function cobbles(
  seed: number,
  columns: number = COBBLE_COLUMNS,
  rows: number = COBBLE_ROWS,
): Cobble[] {
  const random = seededRandom(seed)
  const cellWidth = 1 / columns
  const cellHeight = 1 / rows
  return Array.from({ length: columns * rows }, (_, index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    const shrinkX = GAP + random() * JITTER
    const shrinkY = GAP + random() * JITTER
    return {
      x: (column + (row % 2) / 2 + shrinkX / 2) * cellWidth,
      y: (row + shrinkY / 2) * cellHeight,
      width: cellWidth * (1 - shrinkX),
      height: cellHeight * (1 - shrinkY),
      tone: random(),
    }
  })
}
