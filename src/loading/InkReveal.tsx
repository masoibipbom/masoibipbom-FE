import { useEffect, useEffectEvent, useRef } from 'react'
import {
  type BrushStroke,
  type Point,
  INK_DRAW_MS,
  brushStrokes,
  coverRect,
  pathLength,
  pointAt,
  strokeProgress,
  tipScale,
} from './ink'
import styles from './InkReveal.module.css'

const MAX_PIXEL_RATIO = 2
const STAMP_STEP = 0.05
const DRIFT = 0.004
const DRIFT_LIMIT = 0.012
const DRY_START = 0.05
const DRY_END = 0.3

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

function stamp(mask: CanvasRenderingContext2D, state: StrokeState, distance: number) {
  const { stroke, length } = state
  const fraction = length > 0 ? distance / length : 1
  const centre = pointAt(stroke.points, distance)
  const spread = stroke.width * tipScale(fraction)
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
    if (!bristle.core) {
      ink.inked = ink.inked ? Math.random() >= DRY_START : Math.random() < DRY_END
    }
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
    mask.lineWidth = Math.max(0.5, bristle.radius * spread * 2 * ink.thickness)
    mask.beginPath()
    mask.moveTo(from.x, from.y)
    mask.lineTo(here.x + 0.01, here.y)
    mask.stroke()
    ink.last = here
  })
}

function paintUpTo(mask: CanvasRenderingContext2D, state: StrokeState, target: number) {
  const step = Math.max(1, state.stroke.width * STAMP_STEP)
  while (state.drawn < target) {
    state.drawn = Math.min(target, state.drawn + step)
    stamp(mask, state, state.drawn)
  }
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
      const maskCanvas = document.createElement('canvas')
      maskCanvas.width = canvas.width
      maskCanvas.height = canvas.height
      const mask = maskCanvas.getContext('2d')
      if (!mask || width === 0 || height === 0) {
        finish()
        return
      }
      mask.scale(ratio, ratio)
      mask.strokeStyle = 'white'
      mask.lineCap = 'round'
      mask.lineJoin = 'round'
      const rect = coverRect(image.naturalWidth, image.naturalHeight, width, height)
      const strokes = brushStrokes(seed, width, height).map(startStroke)
      const startedAt = performance.now()

      const draw = (now: number) => {
        if (cancelled) {
          return
        }
        const time = Math.min(1, (now - startedAt) / INK_DRAW_MS)
        for (const state of strokes) {
          paintUpTo(mask, state, state.length * strokeProgress(state.stroke, time))
        }
        context.setTransform(1, 0, 0, 1, 0, 0)
        context.globalCompositeOperation = 'source-over'
        context.clearRect(0, 0, canvas.width, canvas.height)
        context.drawImage(maskCanvas, 0, 0)
        context.globalCompositeOperation = 'source-in'
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        context.drawImage(image, rect.x, rect.y, rect.width, rect.height)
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
