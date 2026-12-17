export type LabelBox = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export type Shift = {
  readonly x: number
  readonly y: number
}

export const MAX_SHIFT = 30
const GAP = 2
const ROUNDS = 14
const SHRINK_PER_ZOOM = 0.15
const SMALLEST_LABEL = 0.82

function limited(value: number, maxShift: number): number {
  return Math.min(maxShift, Math.max(-maxShift, value))
}

export function labelScale(zoom: number): number {
  return Math.min(1, Math.max(SMALLEST_LABEL, 1 - (zoom - 1) * SHRINK_PER_ZOOM))
}

export function spreadLabels(boxes: readonly LabelBox[], maxShift = MAX_SHIFT): Shift[] {
  const spots = boxes.map((box) => ({ box, x: 0, y: 0 }))
  for (let round = 0; round < ROUNDS; round += 1) {
    let touched = false
    for (const [index, a] of spots.entries()) {
      for (const b of spots.slice(index + 1)) {
        const apartX = b.box.x + b.x - (a.box.x + a.x)
        const apartY = b.box.y + b.y - (a.box.y + a.y)
        const overX = (a.box.width + b.box.width) / 2 + GAP - Math.abs(apartX)
        const overY = (a.box.height + b.box.height) / 2 + GAP - Math.abs(apartY)
        if (overX <= 0 || overY <= 0) {
          continue
        }
        touched = true
        if (overX < overY) {
          const push = (apartX < 0 ? -overX : overX) / 2
          a.x = limited(a.x - push, maxShift)
          b.x = limited(b.x + push, maxShift)
        } else {
          const push = (apartY < 0 ? -overY : overY) / 2
          a.y = limited(a.y - push, maxShift)
          b.y = limited(b.y + push, maxShift)
        }
      }
    }
    if (!touched) {
      break
    }
  }
  return spots.map(({ x, y }) => ({ x, y }))
}
