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

export type CropView = {
  readonly scale: number
  readonly x: number
  readonly y: number
}

export type SourceRect = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export function coverScale(image: Size, frame: Size): number {
  return Math.max(frame.width / image.width, frame.height / image.height)
}

function clampAxis(offset: number, imageSpan: number, frameSpan: number): number {
  const limit = Math.max(0, (imageSpan - frameSpan) / 2)
  const clamped = Math.min(limit, Math.max(-limit, offset))
  return clamped === 0 ? 0 : clamped
}

export function clampView(view: CropView, image: Size, frame: Size): CropView {
  const least = coverScale(image, frame)
  const scale = Math.min(least * MAX_ZOOM, Math.max(least, view.scale))
  return {
    scale,
    x: clampAxis(view.x, image.width * scale, frame.width),
    y: clampAxis(view.y, image.height * scale, frame.height),
  }
}

export function initialView(image: Size, frame: Size): CropView {
  return { scale: coverScale(image, frame), x: 0, y: 0 }
}

export function zoomView(
  view: CropView,
  nextScale: number,
  focus: { readonly x: number; readonly y: number },
  image: Size,
  frame: Size,
): CropView {
  const ratio = nextScale / view.scale
  return clampView(
    {
      scale: nextScale,
      x: focus.x - (focus.x - view.x) * ratio,
      y: focus.y - (focus.y - view.y) * ratio,
    },
    image,
    frame,
  )
}

export function sourceRect(view: CropView, image: Size, frame: Size): SourceRect {
  const width = frame.width / view.scale
  const height = frame.height / view.scale
  return {
    x: image.width / 2 - view.x / view.scale - width / 2,
    y: image.height / 2 - view.y / view.scale - height / 2,
    width,
    height,
  }
}
