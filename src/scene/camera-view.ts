import gsap from 'gsap'
import { GATHERING_ELEVATION } from './camera-path'

export const MIN_ZOOM = 0.3
export const MAX_ZOOM = 2.2
export const DEFAULT_ZOOM = 1
export const DRIFT_ZOOM = 1.05
export const WHEEL_ZOOM_RATE = 0.0015
export const MIN_ELEVATION = 0.35
export const MAX_ELEVATION = 1.25

export type CameraView = {
  zoom: number
  tilt: number
}

export const cameraView: CameraView = { zoom: DEFAULT_ZOOM, tilt: 0 }

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

export function pinchZoom(startZoom: number, startGap: number, gap: number): number {
  return clampZoom((startZoom * Math.max(1, startGap)) / Math.max(1, gap))
}

export function wheelZoom(zoom: number, deltaY: number): number {
  return clampZoom(zoom * Math.exp(deltaY * WHEEL_ZOOM_RATE))
}

export function isZoomedOut(zoom: number): boolean {
  return zoom > DRIFT_ZOOM
}

export function tiltPerPixel(height: number): number {
  return Math.PI / 2 / Math.max(1, height)
}

export function clampTilt(tilt: number): number {
  return Math.min(
    MAX_ELEVATION - GATHERING_ELEVATION,
    Math.max(MIN_ELEVATION - GATHERING_ELEVATION, tilt),
  )
}

export function resetCameraView(): void {
  gsap.killTweensOf(cameraView)
  cameraView.zoom = DEFAULT_ZOOM
  cameraView.tilt = 0
}
