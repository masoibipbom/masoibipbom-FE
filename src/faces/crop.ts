export const FACE_WIDTH_PX = 288
export const FACE_HEIGHT_PX = 216
export const FACE_ASPECT = FACE_WIDTH_PX / FACE_HEIGHT_PX
export const FACE_CORNER = 0.035 / 0.3
export const FACE_CORNER_CSS = `${FACE_CORNER * 100}% / ${FACE_CORNER * FACE_ASPECT * 100}%`
export const MAX_FACE_BYTES = 32 * 1024
export const MAX_ZOOM = 4

export type Size = {
  readonly width: number
  readonly height: number
}

export type Point = {
  readonly x: number
  readonly y: number
}

export type CropView = {
  readonly scale: number
  readonly x: number
  readonly y: number
  readonly rotation: number
}

export type CanvasMatrix = {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly d: number
  readonly e: number
  readonly f: number
}

const TURN = 2 * Math.PI

export function wrapRotation(angle: number): number {
  const wrapped = angle - TURN * Math.round(angle / TURN)
  return wrapped === 0 ? 0 : wrapped
}

function frameReach(frame: Size, rotation: number): Size {
  const cos = Math.abs(Math.cos(rotation))
  const sin = Math.abs(Math.sin(rotation))
  return {
    width: frame.width * cos + frame.height * sin,
    height: frame.width * sin + frame.height * cos,
  }
}

export function coverScale(image: Size, frame: Size, rotation = 0): number {
  const reach = frameReach(frame, rotation)
  return Math.max(reach.width / image.width, reach.height / image.height)
}

function clampAxis(offset: number, imageSpan: number, reachSpan: number): number {
  const limit = Math.max(0, (imageSpan - reachSpan) / 2)
  return Math.min(limit, Math.max(-limit, offset))
}

function unsigned(value: number): number {
  return value === 0 ? 0 : value
}

export function clampView(view: CropView, image: Size, frame: Size): CropView {
  const rotation = wrapRotation(view.rotation)
  const least = coverScale(image, frame, rotation)
  const scale = Math.min(least * MAX_ZOOM, Math.max(least, view.scale))
  const cos = Math.cos(rotation)
  const sin = Math.sin(rotation)
  const reach = frameReach(frame, rotation)
  const along = clampAxis(cos * view.x + sin * view.y, image.width * scale, reach.width)
  const across = clampAxis(cos * view.y - sin * view.x, image.height * scale, reach.height)
  return {
    scale,
    x: unsigned(cos * along - sin * across),
    y: unsigned(sin * along + cos * across),
    rotation,
  }
}

export function initialView(image: Size, frame: Size): CropView {
  return { scale: coverScale(image, frame), x: 0, y: 0, rotation: 0 }
}

export function pivotView(
  view: CropView,
  nextScale: number,
  nextRotation: number,
  focus: Point,
  image: Size,
  frame: Size,
): CropView {
  const ratio = nextScale / view.scale
  const turn = nextRotation - view.rotation
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)
  const dx = view.x - focus.x
  const dy = view.y - focus.y
  return clampView(
    {
      scale: nextScale,
      x: focus.x + ratio * (cos * dx - sin * dy),
      y: focus.y + ratio * (sin * dx + cos * dy),
      rotation: nextRotation,
    },
    image,
    frame,
  )
}

export function zoomView(
  view: CropView,
  nextScale: number,
  focus: Point,
  image: Size,
  frame: Size,
): CropView {
  return pivotView(view, nextScale, view.rotation, focus, image, frame)
}

export function rotateView(
  view: CropView,
  nextRotation: number,
  focus: Point,
  image: Size,
  frame: Size,
): CropView {
  return pivotView(view, view.scale, nextRotation, focus, image, frame)
}

export function faceTransform(
  view: CropView,
  image: Size,
  frame: Size,
  output: Size,
): CanvasMatrix {
  const kx = output.width / frame.width
  const ky = output.height / frame.height
  const cos = Math.cos(view.rotation) * view.scale
  const sin = Math.sin(view.rotation) * view.scale
  const halfWidth = image.width / 2
  const halfHeight = image.height / 2
  return {
    a: kx * cos,
    b: ky * sin,
    c: -kx * sin,
    d: ky * cos,
    e: kx * (view.x - cos * halfWidth + sin * halfHeight) + output.width / 2,
    f: ky * (view.y - sin * halfWidth - cos * halfHeight) + output.height / 2,
  }
}
