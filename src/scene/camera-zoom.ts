import { createStore } from 'zustand/vanilla'
import { DEFAULT_ZOOM, zoomStep } from './camera-path'

export type CameraZoom = {
  readonly level: number
}

export const cameraZoom = createStore<CameraZoom>(() => ({ level: DEFAULT_ZOOM }))

export function changeZoom(change: number): void {
  const level = zoomStep(cameraZoom.getState().level, change)
  if (level !== cameraZoom.getState().level) {
    cameraZoom.setState({ level })
  }
}

export function resetZoom(): void {
  cameraZoom.setState({ level: DEFAULT_ZOOM })
}
