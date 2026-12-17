import { describe, expect, it } from 'vitest'
import {
  type CanvasMatrix,
  type CropView,
  type Point,
  type Size,
  MAX_ZOOM,
  clampView,
  coverScale,
  faceTransform,
  initialView,
  pivotView,
  rotateView,
  wrapRotation,
  zoomView,
} from './crop'

const frame = { width: 180, height: 200 }
const output = { width: 360, height: 400 }

function toOutput(matrix: CanvasMatrix, point: Point): Point {
  return {
    x: matrix.a * point.x + matrix.c * point.y + matrix.e,
    y: matrix.b * point.x + matrix.d * point.y + matrix.f,
  }
}

function toImage(matrix: CanvasMatrix, point: Point): Point {
  const det = matrix.a * matrix.d - matrix.b * matrix.c
  const x = point.x - matrix.e
  const y = point.y - matrix.f
  return {
    x: (matrix.d * x - matrix.c * y) / det,
    y: (matrix.a * y - matrix.b * x) / det,
  }
}

function expectCovered(view: CropView, image: Size) {
  const matrix = faceTransform(view, image, frame, output)
  const corners = [
    { x: 0, y: 0 },
    { x: output.width, y: 0 },
    { x: 0, y: output.height },
    { x: output.width, y: output.height },
  ]
  for (const corner of corners) {
    const source = toImage(matrix, corner)
    expect(source.x).toBeGreaterThanOrEqual(-1e-6)
    expect(source.y).toBeGreaterThanOrEqual(-1e-6)
    expect(source.x).toBeLessThanOrEqual(image.width + 1e-6)
    expect(source.y).toBeLessThanOrEqual(image.height + 1e-6)
  }
}

describe('crop', () => {
  it('ảnh vừa đủ phủ khung khi mới mở', () => {
    const landscape = { width: 4000, height: 3000 }
    const view = initialView(landscape, frame)
    expect(view.scale).toBeCloseTo(200 / 3000)
    expect(view.rotation).toBe(0)
    expect(landscape.height * view.scale).toBeCloseTo(frame.height)
    expect(landscape.width * view.scale).toBeGreaterThan(frame.width)
  })

  it('không cho kéo ảnh hở mép khung và giới hạn mức phóng', () => {
    const image = { width: 1000, height: 1000 }
    const least = coverScale(image, frame)
    const pulled = clampView({ scale: least, x: 500, y: -500, rotation: 0 }, image, frame)
    expect(pulled).toEqual({ scale: least, x: 10, y: 0, rotation: 0 })

    const still = { x: 0, y: 0, rotation: 0 }
    expect(clampView({ ...still, scale: least / 2 }, image, frame).scale).toBe(least)
    expect(clampView({ ...still, scale: least * 99 }, image, frame).scale).toBe(least * MAX_ZOOM)
  })

  it('phóng to quanh điểm chạm thì điểm đó đứng yên', () => {
    const image = { width: 1000, height: 1000 }
    const view = initialView(image, frame)
    const focus = { x: 40, y: -30 }
    const zoomed = zoomView(view, view.scale * 2, focus, image, frame)
    const before = (focus.x - view.x) / view.scale
    const after = (focus.x - zoomed.x) / zoomed.scale
    expect(after).toBeCloseTo(before)
  })

  it('xoay nghiêng thì ảnh tự phóng vừa đủ để vẫn phủ kín khung', () => {
    const image = { width: 1000, height: 800 }
    const straight = initialView(image, frame)
    const tilted = rotateView(straight, Math.PI / 6, { x: 0, y: 0 }, image, frame)
    expect(tilted.rotation).toBeCloseTo(Math.PI / 6)
    expect(tilted.scale).toBeCloseTo(coverScale(image, frame, Math.PI / 6))
    expect(tilted.scale).toBeGreaterThan(straight.scale)
    expectCovered(tilted, image)
  })

  it('kéo xa khi đang xoay vẫn không hở góc nào của khung', () => {
    const image = { width: 640, height: 1136 }
    for (const rotation of [-2.5, -1, -0.3, 0.4, 1.2, Math.PI / 2, 3]) {
      for (const shift of [-9999, 9999]) {
        const view = clampView({ scale: 0.9, x: shift, y: -shift, rotation }, image, frame)
        expectCovered(view, image)
      }
    }
  })

  it('vặn hai ngón quanh một điểm thì điểm đó đứng yên khi chưa chạm mép', () => {
    const image = { width: 2000, height: 2000 }
    const view = { scale: 0.3, x: 0, y: 0, rotation: 0 }
    const focus = { x: 30, y: 20 }
    const turned = pivotView(view, view.scale, 0.2, focus, image, frame)
    const before = toImage(faceTransform(view, image, frame, output), {
      x: focus.x * 2 + output.width / 2,
      y: focus.y * 2 + output.height / 2,
    })
    const after = toImage(faceTransform(turned, image, frame, output), {
      x: focus.x * 2 + output.width / 2,
      y: focus.y * 2 + output.height / 2,
    })
    expect(after.x).toBeCloseTo(before.x)
    expect(after.y).toBeCloseTo(before.y)
  })

  it('góc xoay luôn được đưa về khoảng -180° tới 180°', () => {
    expect(wrapRotation(Math.PI * 1.5)).toBeCloseTo(-Math.PI / 2)
    expect(wrapRotation(-Math.PI * 1.5)).toBeCloseTo(Math.PI / 2)
    expect(Object.is(wrapRotation(0), 0)).toBe(true)
    const image = { width: 1000, height: 1000 }
    const view = clampView({ scale: 1, x: 0, y: 0, rotation: Math.PI * 2.25 }, image, frame)
    expect(view.rotation).toBeCloseTo(Math.PI / 4)
  })

  it('ma trận vẽ khớp đúng phần ảnh nằm trong khung khi không xoay', () => {
    const image = { width: 1000, height: 800 }
    const view = { scale: 0.5, x: 20, y: -10, rotation: 0 }
    const matrix = faceTransform(view, image, frame, output)
    const topLeft = toImage(matrix, { x: 0, y: 0 })
    expect(topLeft.x).toBeCloseTo(500 - 40 - 180)
    expect(topLeft.y).toBeCloseTo(400 + 20 - 200)
    const bottomRight = toImage(matrix, { x: output.width, y: output.height })
    expect(bottomRight.x - topLeft.x).toBeCloseTo(360)
    expect(bottomRight.y - topLeft.y).toBeCloseTo(400)
  })

  it('ma trận vẽ đặt tâm ảnh đúng chỗ khi xoay', () => {
    const image = { width: 1000, height: 800 }
    const view = { scale: 0.5, x: 20, y: -10, rotation: 0.7 }
    const center = toOutput(faceTransform(view, image, frame, output), { x: 500, y: 400 })
    expect(center.x).toBeCloseTo(output.width / 2 + 40)
    expect(center.y).toBeCloseTo(output.height / 2 - 20)
  })
})
