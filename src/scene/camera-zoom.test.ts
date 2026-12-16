import { afterEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_ZOOM,
  isFarthestZoom,
  isZoomedOut,
  ZOOM_STEPS,
  zoomFactor,
  zoomStep,
} from './camera-path'
import { cameraZoom, changeZoom, resetZoom } from './camera-zoom'

afterEach(resetZoom)

describe('zoomStep', () => {
  it('dừng ở hai đầu', () => {
    expect(zoomStep(0, -1)).toBe(0)
    expect(zoomStep(ZOOM_STEPS.length - 1, 1)).toBe(ZOOM_STEPS.length - 1)
    expect(zoomStep(1, 1)).toBe(2)
  })

  it('nấc mặc định giữ nguyên khoảng cách cũ', () => {
    expect(zoomFactor(DEFAULT_ZOOM)).toBe(1)
    expect(zoomFactor(0)).toBeLessThan(1)
    expect(zoomFactor(ZOOM_STEPS.length - 1)).toBeGreaterThan(1)
  })
})

describe('isZoomedOut', () => {
  it('đúng ở mọi nấc xa hơn mặc định, nên camera tự xoay ngay khi thu nhỏ', () => {
    expect(ZOOM_STEPS.map((_, level) => isZoomedOut(level))).toEqual([false, false, true, true])
  })
})

describe('isFarthestZoom', () => {
  it('chỉ đúng ở nấc cuối', () => {
    expect(ZOOM_STEPS.map((_, level) => isFarthestZoom(level))).toEqual([false, false, false, true])
  })
})

describe('cameraZoom', () => {
  it('đổi nấc và đặt lại về mặc định', () => {
    changeZoom(1)
    changeZoom(1)
    changeZoom(1)
    expect(cameraZoom.getState().level).toBe(ZOOM_STEPS.length - 1)
    changeZoom(-10)
    expect(cameraZoom.getState().level).toBe(0)
    resetZoom()
    expect(cameraZoom.getState().level).toBe(DEFAULT_ZOOM)
  })
})
