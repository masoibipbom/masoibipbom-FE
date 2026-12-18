import { useEffect, useRef } from 'react'
import {
  advanceEmber,
  emberCount,
  emberFlipWidth,
  emberOffsetX,
  emberOpacity,
  type EmberFocus,
  type EmberKind,
  fitEmbers,
  isEmberGone,
  spawnEmber,
  type Ember,
} from './embers'

const MAX_PIXEL_RATIO = 2
const SPRITE_SIZE = 128
const PETAL_LENGTH = 34
const SHADOW_SHIFT = 2000
const DRAW_SCALE = SPRITE_SIZE / PETAL_LENGTH

type Tint = { readonly core: string; readonly edge: string; readonly glow: string }

type Palette = Readonly<Record<EmberKind, { readonly cool: Tint; readonly warm: Tint }>>

const FOCUS_BLUR: Readonly<Record<EmberFocus, number>> = { sharp: 0, soft: 5, bokeh: 16 }
const FOCUS_GLOW: Readonly<Record<EmberFocus, number>> = { sharp: 12, soft: 6, bokeh: 0 }

type SpriteKey = `${EmberKind}-${EmberFocus}-${'warm' | 'cool'}`

function tracePetal(context: CanvasRenderingContext2D, kind: EmberKind, shiftX: number) {
  const half = PETAL_LENGTH / 2
  const center = SPRITE_SIZE / 2
  context.beginPath()
  if (kind === 'moon') {
    context.ellipse(center + shiftX, center, half * 0.62, half * 0.5, 0, 0, Math.PI * 2)
    return
  }
  const top = center - half
  const bottom = center + half
  const x = center + shiftX
  context.moveTo(x, top)
  context.bezierCurveTo(
    x + half * 0.9,
    top + half * 0.45,
    x + half * 0.62,
    bottom - half * 0.2,
    x,
    bottom,
  )
  context.bezierCurveTo(
    x - half * 0.48,
    bottom - half * 0.35,
    x - half * 0.7,
    top + half * 0.5,
    x,
    top,
  )
}

function makeSprite(kind: EmberKind, focus: EmberFocus, tint: Tint): HTMLCanvasElement | null {
  const sprite = document.createElement('canvas')
  sprite.width = SPRITE_SIZE
  sprite.height = SPRITE_SIZE
  const context = sprite.getContext('2d')
  if (!context) {
    return null
  }
  const center = SPRITE_SIZE / 2
  const blur = FOCUS_BLUR[focus]
  if (blur > 0) {
    context.shadowColor = tint.edge
    context.shadowBlur = blur
    context.shadowOffsetX = SHADOW_SHIFT
    tracePetal(context, kind, -SHADOW_SHIFT)
    context.fill()
    context.shadowColor = tint.core
    context.shadowBlur = blur * 1.6
    context.globalAlpha = 0.5
    tracePetal(context, kind, -SHADOW_SHIFT)
    context.fill()
    return sprite
  }
  const gradient = context.createRadialGradient(
    center - PETAL_LENGTH * 0.12,
    center - PETAL_LENGTH * 0.18,
    0,
    center,
    center,
    PETAL_LENGTH * 0.6,
  )
  gradient.addColorStop(0, tint.core)
  gradient.addColorStop(1, tint.edge)
  context.shadowColor = tint.glow
  context.shadowBlur = FOCUS_GLOW[focus]
  context.fillStyle = gradient
  tracePetal(context, kind, 0)
  context.fill()
  return sprite
}

function buildSprites(palette: Palette): Map<SpriteKey, HTMLCanvasElement> {
  const sprites = new Map<SpriteKey, HTMLCanvasElement>()
  const kinds: readonly EmberKind[] = ['blood', 'moon']
  const focuses: readonly EmberFocus[] = ['sharp', 'soft', 'bokeh']
  for (const kind of kinds) {
    for (const focus of focuses) {
      for (const tone of ['warm', 'cool'] as const) {
        const sprite = makeSprite(kind, focus, palette[kind][tone])
        if (sprite) {
          sprites.set(`${kind}-${focus}-${tone}`, sprite)
        }
      }
    }
  }
  return sprites
}

function drawEmber(
  context: CanvasRenderingContext2D,
  ember: Ember,
  sprites: ReadonlyMap<SpriteKey, HTMLCanvasElement>,
  height: number,
) {
  const opacity = emberOpacity(ember, height)
  const sprite = sprites.get(`${ember.kind}-${ember.focus}-${ember.warm ? 'warm' : 'cool'}`)
  if (opacity <= 0 || !sprite) {
    return
  }
  const size = ember.size * 2 * DRAW_SCALE
  context.save()
  context.translate(ember.x + emberOffsetX(ember), ember.y)
  context.rotate(ember.angle)
  context.scale(emberFlipWidth(ember), 1)
  context.globalAlpha = opacity
  context.globalCompositeOperation = ember.kind === 'moon' ? 'lighter' : 'source-over'
  context.drawImage(sprite, -size / 2, -size / 2, size, size)
  context.restore()
}

export function EmberCanvas({ className }: { readonly className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) {
      return
    }
    const style = getComputedStyle(canvas)
    const color = (name: string) => style.getPropertyValue(name).trim()
    const sprites = buildSprites({
      blood: {
        cool: {
          core: color('--color-pack'),
          edge: color('--color-wolf'),
          glow: color('--color-wolf'),
        },
        warm: {
          core: color('--color-lovers'),
          edge: color('--color-pack'),
          glow: color('--color-wolf'),
        },
      },
      moon: {
        cool: {
          core: color('--color-moonlight'),
          edge: color('--color-mist'),
          glow: color('--color-moonlight'),
        },
        warm: {
          core: color('--color-moonlight'),
          edge: color('--color-dawn'),
          glow: color('--color-dawn'),
        },
      },
    })
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let embers: Ember[] = []
    let frame = 0
    let last = performance.now()

    function draw() {
      if (!context) {
        return
      }
      context.clearRect(0, 0, width, height)
      for (const ember of embers) {
        drawEmber(context, ember, sprites, height)
      }
    }

    function resize() {
      if (!canvas || !context) {
        return
      }
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      embers = fitEmbers(embers, emberCount(width, height), () =>
        spawnEmber(Math.random, width, height, true),
      )
      draw()
    }

    function tick(now: number) {
      const seconds = (now - last) / 1000
      last = now
      embers.forEach((ember, index) => {
        advanceEmber(ember, seconds)
        if (isEmberGone(ember, width)) {
          embers[index] = spawnEmber(Math.random, width, height, false)
        }
      })
      draw()
      frame = requestAnimationFrame(tick)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    if (!still) {
      frame = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  return <canvas ref={ref} className={className} aria-hidden />
}
