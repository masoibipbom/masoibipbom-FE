import { useEffect, useEffectEvent, useRef } from 'react'
import {
  type BrushStroke,
  INK_DRAW_MS,
  type Point,
  brushStrokes,
  coverRect,
  dryness,
  fillAlpha,
  pathLength,
  pointAt,
  pressureAt,
  strokeProgress,
  wetKeep,
} from './ink'
import styles from './InkReveal.module.css'

const MAX_PIXEL_RATIO = 2
const STAMP_STEP = 0.04
const DRIFT = 0.004
const DRIFT_LIMIT = 0.012
const WET_ALPHA = 0.85

type InkRevealProps = {
  readonly src: string
  readonly seed: number
  readonly onDone: () => void
}

type BristleState = {
  shift: number
  thickness: number
  inked: boolean
  last: Point | null
}

type StrokeState = {
  readonly stroke: BrushStroke
  readonly length: number
  readonly bristles: BristleState[]
  drawn: number
}

type Layers = {
  readonly mask: CanvasRenderingContext2D
  readonly wet: CanvasRenderingContext2D | null
}

function startStroke(stroke: BrushStroke): StrokeState {
  return {
    stroke,
    length: pathLength(stroke.points),
    bristles: stroke.bristles.map(() => ({ shift: 0, thickness: 1, inked: true, last: null })),
    drawn: 0,
  }
}

function drift(value: number, step: number, limit: number): number {
  return Math.min(limit, Math.max(-limit, value + (Math.random() - 0.5) * step))
}

function staysInked(inked: boolean, core: boolean, dry: number): boolean {
  if (core) {
    return inked ? Math.random() >= dry * 0.08 : Math.random() < 0.1 + (1 - dry) * 0.5
  }
  return inked ? Math.random() >= 0.05 + dry * 0.1 : Math.random() < 0.3 - dry * 0.15
}

function line(context: CanvasRenderingContext2D, from: Point, to: Point, width: number) {
  context.lineWidth = width
  context.beginPath()
  context.moveTo(from.x, from.y)
  context.lineTo(to.x + 0.01, to.y)
  context.stroke()
}

function stamp(layers: Layers, state: StrokeState, distance: number) {
  const { stroke, length } = state
  const fraction = length > 0 ? distance / length : 1
  const centre = pointAt(stroke.points, distance)
  const spread = stroke.width * pressureAt(fraction)
  const dry = dryness(fraction)
  stroke.bristles.forEach((bristle, index) => {
    const ink = state.bristles[index]
    if (!ink) {
      return
    }
    if (fraction > bristle.reach) {
      ink.last = null
      return
    }
    ink.shift = drift(ink.shift, DRIFT, DRIFT_LIMIT)
    ink.thickness = Math.min(1.2, Math.max(0.7, ink.thickness + (Math.random() - 0.5) * 0.08))
    ink.inked = staysInked(ink.inked, bristle.core, dry)
    const offset = bristle.offset + ink.shift
    const here = {
      x: centre.x + stroke.normal.x * offset * spread,
      y: centre.y + stroke.normal.y * offset * spread,
    }
    if (!ink.inked) {
      ink.last = null
      return
    }
    const from = ink.last ?? here
    const width = Math.max(0.5, bristle.radius * spread * 2 * ink.thickness * (1 - dry * 0.35))
    line(layers.mask, from, here, width)
    if (layers.wet) {
      line(layers.wet, from, here, width)
    }
    ink.last = here
  })
}

function paintUpTo(layers: Layers, state: StrokeState, target: number) {
  const step = Math.max(1, state.stroke.width * STAMP_STEP)
  while (state.drawn < target) {
    state.drawn = Math.min(target, state.drawn + step)
    stamp(layers, state, state.drawn)
  }
}

function layer(width: number, height: number, ratio: number, colour: string) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) {
    return null
  }
  context.scale(ratio, ratio)
  context.strokeStyle = colour
  context.lineCap = 'round'
  context.lineJoin = 'round'
  return { canvas, context }
}

export function InkReveal({ src, seed, onDone }: InkRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const finish = useEffectEvent(onDone)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) {
      finish()
      return
    }
    let frame = 0
    let cancelled = false
    const image = new Image()
    image.src = src

    const begin = () => {
      if (cancelled) {
        return
      }
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      const mask = layer(canvas.width, canvas.height, ratio, 'white')
      if (!mask || width === 0 || height === 0) {
        finish()
        return
      }
      const inkColour = getComputedStyle(canvas).getPropertyValue('--color-void').trim()
      const wet = inkColour ? layer(canvas.width, canvas.height, ratio, inkColour) : null
      if (wet) {
        wet.context.globalAlpha = WET_ALPHA
      }
      const layers = { mask: mask.context, wet: wet?.context ?? null }
      const rect = coverRect(image.naturalWidth, image.naturalHeight, width, height)
      const strokes = brushStrokes(seed, width, height).map(startStroke)
      const startedAt = performance.now()
      let previous = startedAt

      const dryWet = (elapsed: number, fill: number) => {
        if (!wet) {
          return
        }
        const keep = wetKeep(elapsed) * (1 - fill)
        wet.context.save()
        wet.context.setTransform(1, 0, 0, 1, 0, 0)
        wet.context.globalCompositeOperation = 'destination-out'
        wet.context.globalAlpha = 1 - keep
        wet.context.fillRect(0, 0, wet.canvas.width, wet.canvas.height)
        wet.context.restore()
      }

      const draw = (now: number) => {
        if (cancelled) {
          return
        }
        const time = Math.min(1, (now - startedAt) / INK_DRAW_MS)
        const fill = fillAlpha(time)
        dryWet(now - previous, fill)
        previous = now
        for (const state of strokes) {
          paintUpTo(layers, state, state.length * strokeProgress(state.stroke, time))
        }
        context.setTransform(1, 0, 0, 1, 0, 0)
        context.globalCompositeOperation = 'source-over'
        context.globalAlpha = 1
        context.clearRect(0, 0, canvas.width, canvas.height)
        context.drawImage(mask.canvas, 0, 0)
        context.globalCompositeOperation = 'source-in'
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        context.drawImage(image, rect.x, rect.y, rect.width, rect.height)
        context.globalCompositeOperation = 'source-over'
        if (fill > 0) {
          context.globalAlpha = fill
          context.drawImage(image, rect.x, rect.y, rect.width, rect.height)
          context.globalAlpha = 1
        }
        if (wet) {
          context.setTransform(1, 0, 0, 1, 0, 0)
          context.drawImage(wet.canvas, 0, 0)
        }
        if (time >= 1) {
          finish()
          return
        }
        frame = requestAnimationFrame(draw)
      }
      frame = requestAnimationFrame(draw)
    }

    image
      .decode()
      .then(begin)
      .catch(() => {
        if (!cancelled) {
          finish()
        }
      })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [src, seed])

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden />
}
