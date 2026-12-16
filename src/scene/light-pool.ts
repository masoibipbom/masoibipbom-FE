import { CanvasTexture } from 'three'

export const LIGHT_POOL_ORDER = 1
const SIZE = 128
const FALLOFF_STEPS = 8

export function lightPoolTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext('2d')
  if (context) {
    const half = SIZE / 2
    const gradient = context.createRadialGradient(half, half, 0, half, half, half)
    for (let step = 0; step <= FALLOFF_STEPS; step += 1) {
      const distance = step / FALLOFF_STEPS
      const level = Math.round((1 - distance) ** 2 * 255)
      gradient.addColorStop(distance, `rgb(${level} ${level} ${level})`)
    }
    context.fillStyle = gradient
    context.fillRect(0, 0, SIZE, SIZE)
  }
  return new CanvasTexture(canvas)
}
