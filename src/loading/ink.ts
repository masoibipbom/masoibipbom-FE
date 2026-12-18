import { seededRandom } from '../scene/layout'

export const INK_DRAW_MS = 2500
export const INK_STROKES = 4
export const BRISTLES = 56
export const CORE_SHARE = 0.7
export const PRESSURE_FLOOR = 0.8
export const STROKES_END = 0.9
export const WET_HALF_LIFE_MS = 110
const STROKE_OVERLAP = 1.3
const BRUSH_SPREAD = 2.3
const PRESS_SHARE = 0.08
const LIFT_SHARE = 0.12
const END_MARGIN = 0.18
const BOW = 0.9
const SWAY = 0.04
const POINTS = 40

export type Point = { readonly x: number; readonly y: number }

export type Rect = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export type Bristle = {
  readonly offset: number
  readonly radius: number
  readonly reach: number
  readonly core: boolean
}

export type BrushStroke = {
  readonly points: readonly Point[]
  readonly width: number
  readonly normal: Point
  readonly bristles: readonly Bristle[]
  readonly start: number
  readonly end: number
}

export function coverRect(
  imageWidth: number,
  imageHeight: number,
  width: number,
  height: number,
): Rect {
  if (imageWidth <= 0 || imageHeight <= 0) {
    return { x: 0, y: 0, width, height }
  }
  const scale = Math.max(width / imageWidth, height / imageHeight)
  const drawnWidth = imageWidth * scale
  return {
    x: (width - drawnWidth) / 2,
    y: 0,
    width: drawnWidth,
    height: imageHeight * scale,
  }
}

function bristlesFor(random: () => number): Bristle[] {
  return Array.from({ length: BRISTLES }, (_, index) => {
    const offset = (index + 0.5) / BRISTLES - 0.5 + (random() - 0.5) / BRISTLES
    const core = Math.abs(offset) <= CORE_SHARE / 2
    return {
      offset,
      radius: core ? 0.02 + random() * 0.014 : 0.005 + random() * 0.012,
      reach: core ? 1 : 0.4 + random() * 0.6,
      core,
    }
  })
}

export function brushStrokes(
  seed: number,
  width: number,
  height: number,
  count: number = INK_STROKES,
): BrushStroke[] {
  const random = seededRandom(seed)
  const angle = 1 + random() * 0.25
  const along = { x: Math.cos(angle), y: Math.sin(angle) }
  const normal = { x: -along.y, y: along.x }
  const corners = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: 0, y: height },
    { x: width, y: height },
  ]
  const across = corners.map((corner) => corner.x * normal.x + corner.y * normal.y)
  const lengthwise = corners.map((corner) => corner.x * along.x + corner.y * along.y)
  const spacing = (Math.max(...across) - Math.min(...across)) / (count - BOW)
  const bow = spacing * BOW * (random() < 0.5 ? -1 : 1)
  const acrossMin = Math.min(...across) - Math.max(bow, 0)
  const reach = Math.max(...lengthwise) - Math.min(...lengthwise)
  const alongMin = Math.min(...lengthwise) - reach * END_MARGIN
  const alongMax = Math.max(...lengthwise) + reach * END_MARGIN
  const strokeWidth = spacing * BRUSH_SPREAD
  const slot = STROKES_END / (count - 1 + STROKE_OVERLAP)

  return Array.from({ length: count }, (_, index) => {
    const centre = acrossMin + spacing * (index + 0.5)
    const forward = index % 2 === 0
    const wobble = random() * Math.PI * 2
    const points = Array.from({ length: POINTS }, (_, step) => {
      const t = step / (POINTS - 1)
      const distance = alongMin + (alongMax - alongMin) * (forward ? t : 1 - t)
      const across = (distance - alongMin) / (alongMax - alongMin)
      const curve = Math.sin(across * Math.PI) * bow
      const sway = Math.sin(t * Math.PI * 2 + wobble) * spacing * SWAY
      const shift = centre + curve + sway
      return {
        x: along.x * distance + normal.x * shift,
        y: along.y * distance + normal.y * shift,
      }
    })
    const start = index * slot
    return {
      points,
      width: strokeWidth,
      normal,
      bristles: bristlesFor(random),
      start,
      end: Math.min(STROKES_END, start + slot * STROKE_OVERLAP),
    }
  })
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}

export function strokeProgress(stroke: BrushStroke, time: number): number {
  const span = stroke.end - stroke.start
  if (span <= 0) {
    return time >= stroke.end ? 1 : 0
  }
  const raw = Math.min(1, Math.max(0, (time - stroke.start) / span))
  return easeInOut(raw)
}

export function pathLength(points: readonly Point[]): number {
  let total = 0
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1]
    const to = points[index]
    if (from && to) {
      total += Math.hypot(to.x - from.x, to.y - from.y)
    }
  }
  return total
}

export function pointAt(points: readonly Point[], distance: number): Point {
  let walked = 0
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1]
    const to = points[index]
    if (!from || !to) {
      continue
    }
    const piece = Math.hypot(to.x - from.x, to.y - from.y)
    if (walked + piece >= distance && piece > 0) {
      const t = (distance - walked) / piece
      return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }
    }
    walked += piece
  }
  return points.at(-1) ?? { x: 0, y: 0 }
}

export function pressureAt(fraction: number): number {
  const f = Math.min(1, Math.max(0, fraction))
  if (f < PRESS_SHARE) {
    return 0.45 + (0.6 * f) / PRESS_SHARE
  }
  const liftFrom = 1 - LIFT_SHARE
  if (f <= liftFrom) {
    return 1.05 - (1.05 - PRESSURE_FLOOR) * ((f - PRESS_SHARE) / (liftFrom - PRESS_SHARE))
  }
  return PRESSURE_FLOOR * (1 - 0.75 * ((f - liftFrom) / LIFT_SHARE))
}

export function dryness(fraction: number): number {
  return Math.min(1, Math.max(0, (fraction - 0.5) / 0.5))
}

export function fillAlpha(time: number): number {
  return Math.min(1, Math.max(0, (time - STROKES_END) / (1 - STROKES_END)))
}

export function wetKeep(elapsedMs: number, halfLifeMs: number = WET_HALF_LIFE_MS): number {
  if (!(elapsedMs > 0) || !(halfLifeMs > 0)) {
    return 1
  }
  return 0.5 ** (elapsedMs / halfLifeMs)
}
