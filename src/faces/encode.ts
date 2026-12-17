import { FACE_MIME } from '../net/http'
import { FACE_HEIGHT_PX, FACE_WIDTH_PX, MAX_FACE_BYTES, type SourceRect } from './crop'

export const JPEG_QUALITIES = [0.86, 0.76, 0.66, 0.56, 0.46, 0.36] as const

export type JpegEncoder = (quality: number) => Promise<Blob | null>

export async function smallestFittingJpeg(
  encode: JpegEncoder,
  maxBytes: number = MAX_FACE_BYTES,
): Promise<Blob | null> {
  for (const quality of JPEG_QUALITIES) {
    const blob = await encode(quality)
    if (blob && blob.type === FACE_MIME && blob.size > 0 && blob.size <= maxBytes) {
      return blob
    }
  }
  return null
}

export function encodeFace(source: CanvasImageSource, rect: SourceRect): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = FACE_WIDTH_PX
  canvas.height = FACE_HEIGHT_PX
  const context = canvas.getContext('2d')
  if (!context) {
    return Promise.resolve(null)
  }
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    source,
    rect.x,
    rect.y,
    rect.width,
    rect.height,
    0,
    0,
    FACE_WIDTH_PX,
    FACE_HEIGHT_PX,
  )
  const encode: JpegEncoder = (quality) =>
    new Promise((resolve) => {
      canvas.toBlob(resolve, FACE_MIME, quality)
    })
  return smallestFittingJpeg(encode).finally(() => {
    canvas.width = 0
    canvas.height = 0
  })
}
