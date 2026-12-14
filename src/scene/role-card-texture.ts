import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Palette } from './palette'
import { NAME_BAND, fitFontSize } from './role-card'

export const CARD_TEXTURE_WIDTH = 512
export const CARD_TEXTURE_HEIGHT = 768
const FONT_FAMILY = "'Texturina', Georgia, serif"
const TITLE_MAX = 112
const TITLE_MIN = 48
const MARGIN = 28
const TEXTURE_SCALE = 2

export function createCardTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = CARD_TEXTURE_WIDTH * TEXTURE_SCALE
  canvas.height = CARD_TEXTURE_HEIGHT * TEXTURE_SCALE
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function context(texture: CanvasTexture): CanvasRenderingContext2D | null {
  const image: unknown = texture.image
  if (!(image instanceof HTMLCanvasElement)) {
    return null
  }
  const ctx = image.getContext('2d')
  ctx?.setTransform(TEXTURE_SCALE, 0, 0, TEXTURE_SCALE, 0, 0)
  return ctx
}

export function loadCardArt(url: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') {
    return Promise.resolve(null)
  }
  const image = new Image()
  image.decoding = 'async'
  image.src = url
  return image.decode().then(
    () => image,
    () => null,
  )
}

function drawArt(ctx: CanvasRenderingContext2D, art: HTMLImageElement): void {
  ctx.drawImage(art, 0, 0, CARD_TEXTURE_WIDTH, CARD_TEXTURE_HEIGHT)
}

function fitTitle(ctx: CanvasRenderingContext2D, title: string, maxWidth: number): number {
  return fitFontSize(title, maxWidth, TITLE_MAX, TITLE_MIN, (text, candidate) => {
    ctx.font = `700 ${candidate}px ${FONT_FAMILY}`
    return ctx.measureText(text).width
  })
}

function nameBand(ctx: CanvasRenderingContext2D, palette: Palette, title: string): void {
  const top = CARD_TEXTURE_HEIGHT * (1 - NAME_BAND)
  const shade = ctx.createLinearGradient(0, top - 40, 0, CARD_TEXTURE_HEIGHT)
  shade.addColorStop(0, 'transparent')
  shade.addColorStop(0.35, palette.night)
  shade.addColorStop(1, palette.night)
  ctx.globalAlpha = 0.82
  ctx.fillStyle = shade
  ctx.fillRect(0, top - 40, CARD_TEXTURE_WIDTH, CARD_TEXTURE_HEIGHT - top + 40)
  ctx.globalAlpha = 1
  const y = top + (CARD_TEXTURE_HEIGHT - top) / 2
  ornament(ctx, y - 62, palette.amber)
  ornament(ctx, y + 62, palette.amber)
  const size = Math.min(84, fitTitle(ctx, title, CARD_TEXTURE_WIDTH - (MARGIN + 60) * 2))
  ctx.font = `700 ${size}px ${FONT_FAMILY}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = palette.wood
  ctx.fillText(title, CARD_TEXTURE_WIDTH / 2, y + 3)
  ctx.fillStyle = palette.sunrise
  ctx.fillText(title, CARD_TEXTURE_WIDTH / 2, y)
}

function frame(ctx: CanvasRenderingContext2D, color: string): void {
  ctx.strokeStyle = color
  ctx.lineWidth = 6
  ctx.strokeRect(MARGIN, MARGIN, CARD_TEXTURE_WIDTH - MARGIN * 2, CARD_TEXTURE_HEIGHT - MARGIN * 2)
  ctx.lineWidth = 2
  ctx.strokeRect(
    MARGIN + 14,
    MARGIN + 14,
    CARD_TEXTURE_WIDTH - (MARGIN + 14) * 2,
    CARD_TEXTURE_HEIGHT - (MARGIN + 14) * 2,
  )
}

function ornament(ctx: CanvasRenderingContext2D, y: number, color: string): void {
  const center = CARD_TEXTURE_WIDTH / 2
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(center - 150, y)
  ctx.lineTo(center - 24, y)
  ctx.moveTo(center + 24, y)
  ctx.lineTo(center + 150, y)
  ctx.stroke()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(center, y - 12)
  ctx.lineTo(center + 12, y)
  ctx.lineTo(center, y + 12)
  ctx.lineTo(center - 12, y)
  ctx.closePath()
  ctx.fill()
}

export function paintCardBack(
  texture: CanvasTexture,
  palette: Palette,
  art: HTMLImageElement | null = null,
): void {
  const ctx = context(texture)
  if (!ctx) {
    return
  }
  if (art) {
    drawArt(ctx, art)
    texture.needsUpdate = true
    return
  }
  ctx.fillStyle = palette['stone-dark']
  ctx.fillRect(0, 0, CARD_TEXTURE_WIDTH, CARD_TEXTURE_HEIGHT)
  ctx.strokeStyle = palette.stone
  ctx.lineWidth = 10
  for (let offset = -CARD_TEXTURE_HEIGHT; offset < CARD_TEXTURE_WIDTH; offset += 36) {
    ctx.beginPath()
    ctx.moveTo(offset, 0)
    ctx.lineTo(offset + CARD_TEXTURE_HEIGHT, CARD_TEXTURE_HEIGHT)
    ctx.stroke()
  }
  frame(ctx, palette.mist)
  ctx.fillStyle = palette.moonlight
  ctx.beginPath()
  ctx.arc(CARD_TEXTURE_WIDTH / 2, CARD_TEXTURE_HEIGHT / 2, 70, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = palette['stone-dark']
  ctx.beginPath()
  ctx.arc(CARD_TEXTURE_WIDTH / 2 + 34, CARD_TEXTURE_HEIGHT / 2 - 16, 62, 0, Math.PI * 2)
  ctx.fill()
  texture.needsUpdate = true
}

export function paintCardFront(
  texture: CanvasTexture,
  palette: Palette,
  title: string,
  art: HTMLImageElement | null = null,
): void {
  const ctx = context(texture)
  if (!ctx) {
    return
  }
  if (art) {
    drawArt(ctx, art)
    nameBand(ctx, palette, title)
    texture.needsUpdate = true
    return
  }
  const gradient = ctx.createLinearGradient(0, 0, 0, CARD_TEXTURE_HEIGHT)
  gradient.addColorStop(0, palette['night-mid'])
  gradient.addColorStop(1, palette.night)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, CARD_TEXTURE_WIDTH, CARD_TEXTURE_HEIGHT)
  frame(ctx, palette.sunrise)
  ornament(ctx, CARD_TEXTURE_HEIGHT / 2 - 110, palette.amber)
  ornament(ctx, CARD_TEXTURE_HEIGHT / 2 + 110, palette.amber)
  const size = fitTitle(ctx, title, CARD_TEXTURE_WIDTH - (MARGIN + 40) * 2)
  ctx.font = `700 ${size}px ${FONT_FAMILY}`
  ctx.fillStyle = palette.sunrise
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(title, CARD_TEXTURE_WIDTH / 2, CARD_TEXTURE_HEIGHT / 2)
  texture.needsUpdate = true
}

export function loadCardFont(title: string): Promise<unknown> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return Promise.resolve()
  }
  return document.fonts.load(`700 ${TITLE_MAX}px ${FONT_FAMILY}`, title).catch(() => undefined)
}
