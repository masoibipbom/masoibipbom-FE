import { describe, expect, it } from 'vitest'
import { MAX_ZOOM, clampView, coverScale, initialView, sourceRect, zoomView } from './crop'

const frame = { width: 180, height: 200 }

describe('crop', () => {
  it('ảnh vừa đủ phủ khung khi mới mở', () => {
    const landscape = { width: 4000, height: 3000 }
    const view = initialView(landscape, frame)
    expect(view.scale).toBeCloseTo(200 / 3000)
    expect(landscape.height * view.scale).toBeCloseTo(frame.height)
    expect(landscape.width * view.scale).toBeGreaterThan(frame.width)
  })

  it('không cho kéo ảnh hở mép khung và giới hạn mức phóng', () => {
    const image = { width: 1000, height: 1000 }
    const least = coverScale(image, frame)
    const pulled = clampView({ scale: least, x: 500, y: -500 }, image, frame)
    expect(pulled).toEqual({ scale: least, x: 10, y: 0 })

    expect(clampView({ scale: least / 2, x: 0, y: 0 }, image, frame).scale).toBe(least)
    expect(clampView({ scale: least * 99, x: 0, y: 0 }, image, frame).scale).toBe(least * MAX_ZOOM)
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

  it('vùng cắt khớp phần ảnh nằm trong khung', () => {
    const image = { width: 1000, height: 800 }
    const view = { scale: 0.5, x: 20, y: -10 }
    const rect = sourceRect(view, image, frame)
    expect(rect.width).toBeCloseTo(360)
    expect(rect.height).toBeCloseTo(400)
    expect(rect.x).toBeCloseTo(500 - 40 - 180)
    expect(rect.y).toBeCloseTo(400 + 20 - 200)
  })

  it('vùng cắt luôn nằm trong ảnh sau khi giới hạn', () => {
    const image = { width: 640, height: 1136 }
    const view = clampView({ scale: 0.9, x: 9999, y: -9999 }, image, frame)
    const rect = sourceRect(view, image, frame)
    expect(rect.x).toBeGreaterThanOrEqual(-1e-9)
    expect(rect.y).toBeGreaterThanOrEqual(-1e-9)
    expect(rect.x + rect.width).toBeLessThanOrEqual(image.width + 1e-9)
    expect(rect.y + rect.height).toBeLessThanOrEqual(image.height + 1e-9)
  })
})
