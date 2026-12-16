import { CanvasTexture, SRGBColorSpace } from 'three'
import { seededRandom } from './layout'
import { mixedHex, type Palette } from './palette'

const SIZE = 512
const SEED = 20261228
const BOARDS = 9
const GRAIN_LINES = 9
const POST_WIDTH = 0.085
const TOP_BEAM = 0.1
const RAIL_AT = 0.16
const RAIL_HEIGHT = 0.06
const FOOTING = 0.16
const NOTCHES = 46

type Box = readonly [left: number, bottom: number, width: number, height: number]

export function wallTexture(palette: Palette): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext('2d')
  if (context) {
    drawWall(context, palette)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function drawWall(context: CanvasRenderingContext2D, palette: Palette): void {
  const random = seededRandom(SEED)
  const dark = mixedHex(palette, 'stone-dark', 'night', 0.5)
  const fill = ([left, bottom, width, height]: Box, color: string) => {
    context.fillStyle = color
    context.fillRect(left * SIZE, (1 - bottom - height) * SIZE, width * SIZE, height * SIZE)
  }
  const grain = ([left, bottom, width, height]: Box, upright: boolean, lines: number) => {
    context.lineWidth = 1.6
    for (let index = 0; index < lines; index += 1) {
      const share = random()
      const bend = (random() - 0.5) * 10
      context.globalAlpha = 0.16 + random() * 0.26
      context.strokeStyle = random() < 0.7 ? dark : mixedHex(palette, 'wood', 'mist', 0.6)
      const from = random() * 0.4
      const to = 0.6 + random() * 0.4
      const x = (along: number) => (left + width * (upright ? share : along)) * SIZE
      const y = (along: number) => (1 - bottom - height * (upright ? along : share)) * SIZE
      context.beginPath()
      context.moveTo(x(from), y(from))
      context.quadraticCurveTo(
        x(0.5) + (upright ? bend : 0),
        y(0.5) + (upright ? 0 : bend),
        x(to),
        y(to),
      )
      context.stroke()
    }
    context.globalAlpha = 1
  }

  fill([0, 0, 1, 1], dark)
  const width = 1 / BOARDS
  for (let index = 0; index < BOARDS; index += 1) {
    const board: Box = [index * width + 0.004, 0, width - 0.008, 1]
    const tone = mixedHex(palette, 'wood', 'mist', 0.3 + random() * 0.32)
    fill(board, tone)
    grain(board, true, GRAIN_LINES)
    if (random() < 0.6) {
      const x = (board[0] + board[2] * (0.35 + random() * 0.3)) * SIZE
      const y = (0.2 + random() * 0.5) * SIZE
      context.globalAlpha = 0.55
      context.fillStyle = dark
      context.beginPath()
      context.ellipse(x, y, 5, 9, 0, 0, Math.PI * 2)
      context.fill()
      context.globalAlpha = 1
    }
  }

  const beamTone = mixedHex(palette, 'stone-dark', 'wood', 0.42)
  const edgeTone = mixedHex(palette, 'wood', 'mist', 0.15)
  const beams: readonly { readonly box: Box; readonly upright: boolean }[] = [
    { box: [0, RAIL_AT, 1, RAIL_HEIGHT], upright: false },
    { box: [0, 1 - TOP_BEAM, 1, TOP_BEAM], upright: false },
    { box: [0, 0, POST_WIDTH, 1], upright: true },
    { box: [1 - POST_WIDTH, 0, POST_WIDTH, 1], upright: true },
  ]
  for (const side of [0, 1]) {
    const x = (share: number) => (side === 0 ? share : 1 - share) * SIZE
    const y = (share: number) => (1 - share) * SIZE
    context.lineWidth = 0.05 * SIZE
    for (const [tone, shift] of [
      [dark, 0.012],
      [beamTone, 0],
    ] as const) {
      context.strokeStyle = tone
      context.beginPath()
      context.moveTo(x(0.04), y(0.7 - shift))
      context.lineTo(x(0.27), y(0.94 - shift))
      context.stroke()
    }
  }
  for (const { box, upright } of beams) {
    const [left, bottom, span, height] = box
    context.globalAlpha = 0.6
    fill([left - 0.012, bottom - 0.016, span + 0.024, height + 0.02], dark)
    context.globalAlpha = 1
    fill(box, beamTone)
    grain(box, upright, 16)
    fill(
      upright ? [left, bottom, 0.006, height] : [left, bottom + height - 0.008, span, 0.008],
      edgeTone,
    )
  }
  context.fillStyle = dark
  for (const x of [POST_WIDTH / 2, 1 - POST_WIDTH / 2]) {
    for (const y of [RAIL_AT + RAIL_HEIGHT / 2, 1 - TOP_BEAM / 2]) {
      context.beginPath()
      context.arc(x * SIZE, (1 - y) * SIZE, 6, 0, Math.PI * 2)
      context.fill()
    }
  }

  fill([0, 0, 1, FOOTING], dark)
  for (const [row, columns] of [
    [0, 6],
    [1, 7],
  ] as const) {
    for (let column = -1; column < columns; column += 1) {
      const step = 1 / columns
      const left = (column + row * 0.5) * step + 0.008
      context.fillStyle = mixedHex(palette, 'stone', 'mist', 0.1 + random() * 0.4)
      context.beginPath()
      context.roundRect(
        left * SIZE,
        (1 - (row + 1) * (FOOTING / 2) + 0.006) * SIZE,
        (step - 0.016) * SIZE,
        (FOOTING / 2 - 0.012) * SIZE,
        9,
      )
      context.fill()
    }
  }
  context.globalAlpha = 0.22
  context.fillStyle = dark
  for (let index = 0; index < NOTCHES; index += 1) {
    context.beginPath()
    context.arc(
      random() * SIZE,
      (1 - random() * FOOTING) * SIZE,
      1.5 + random() * 3,
      0,
      Math.PI * 2,
    )
    context.fill()
  }
  context.globalAlpha = 1
}
