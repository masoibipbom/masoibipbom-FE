import { seededRandom } from '../scene/layout'

export const INK_DRAW_MS = 1500
export const INK_STROKES = 6
export const BRISTLES = 44
export const CORE_SHARE = 0.7
const STROKE_OVERLAP = 1.25
const BRUSH_SPREAD = 1.9
const TIP_SHARE = 0.08
const POINTS = 28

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
      radius: core ? 0.035 + random() * 0.02 : 0.01 + random() * 0.02,
      reach: core ? 1 : 0.45 + random() * 0.55,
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
  const acrossMin = Math.min(...across)
  const acrossMax = Math.max(...across)
  const margin = (Math.max(...lengthwise) - Math.min(...lengthwise)) * 0.12
  const alongMin = Math.min(...lengthwise) - margin
  const alongMax = Math.max(...lengthwise) + margin
  const spacing = (acrossMax - acrossMin) / count
  const strokeWidth = spacing * BRUSH_SPREAD
  const slot = 1 / (count - 1 + STROKE_OVERLAP)

  return Array.from({ length: count }, (_, index) => {
    const centre = acrossMin + spacing * (index + 0.5)
    const forward = index % 2 === 0
    const wobble = random() * Math.PI * 2
    const points = Array.from({ length: POINTS }, (_, step) => {
      const t = step / (POINTS - 1)
      const distance = alongMin + (alongMax - alongMin) * (forward ? t : 1 - t)
      const sway = Math.sin(t * Math.PI * 1.5 + wobble) * spacing * 0.1
      const shift = centre + sway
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
      end: Math.min(1, start + slot * STROKE_OVERLAP),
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

export function tipScale(fraction: number): number {
  if (fraction >= TIP_SHARE) {
    return 1
  }
  return 0.35 + (0.65 * Math.max(0, fraction)) / TIP_SHARE
}
