import { afterEach, describe, expect, it } from 'vitest'
import { GATHERING_ELEVATION } from './camera-path'
import {
  cameraView,
  clampTilt,
  clampZoom,
  DEFAULT_ZOOM,
  isZoomedOut,
  MAX_ELEVATION,
  MAX_ZOOM,
  MIN_ELEVATION,
  MIN_ZOOM,
  pinchZoom,
  resetCameraView,
  tiltPerPixel,
  wheelZoom,
} from './camera-view'

afterEach(resetCameraView)

describe('zoom', () => {
  it('giữ trong khoảng cho phép', () => {
    expect(clampZoom(0.1)).toBe(MIN_ZOOM)
    expect(clampZoom(9)).toBe(MAX_ZOOM)
    expect(clampZoom(1.3)).toBe(1.3)
  })

  it('mở hai ngón ra thì lại gần, chụm vào thì ra xa', () => {
    expect(pinchZoom(1, 100, 125)).toBeCloseTo(0.8)
    expect(pinchZoom(1, 100, 50)).toBeCloseTo(2)
    expect(pinchZoom(1, 100, 10)).toBe(MAX_ZOOM)
    expect(pinchZoom(1, 100, 0)).toBe(MAX_ZOOM)
  })

  it('lăn chuột xuống thì ra xa, lên thì lại gần', () => {
    expect(wheelZoom(1, 100)).toBeGreaterThan(1)
    expect(wheelZoom(1, -100)).toBeLessThan(1)
    expect(wheelZoom(1, 100_000)).toBe(MAX_ZOOM)
  })

  it('chỉ tự xoay khi ra xa hơn mặc định một chút', () => {
    expect(isZoomedOut(DEFAULT_ZOOM)).toBe(false)
    expect(isZoomedOut(1.02)).toBe(false)
    expect(isZoomedOut(1.5)).toBe(true)
  })
})

describe('nghiêng', () => {
  it('góc ngẩng không vượt giới hạn', () => {
    expect(GATHERING_ELEVATION + clampTilt(5)).toBeCloseTo(MAX_ELEVATION)
    expect(GATHERING_ELEVATION + clampTilt(-5)).toBeCloseTo(MIN_ELEVATION)
    expect(clampTilt(0.1)).toBe(0.1)
  })

  it('kéo hết chiều cao màn hình thì nghiêng một phần tư vòng', () => {
    expect(tiltPerPixel(800) * 800).toBeCloseTo(Math.PI / 2)
  })
})

describe('resetCameraView', () => {
  it('đưa zoom và góc nghiêng về mặc định', () => {
    cameraView.zoom = 2
    cameraView.tilt = 0.3
    resetCameraView()
    expect(cameraView).toEqual({ zoom: DEFAULT_ZOOM, tilt: 0 })
  })
})
