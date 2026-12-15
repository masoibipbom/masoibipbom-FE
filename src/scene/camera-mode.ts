import { createStore } from 'zustand/vanilla'

export type CameraMode = {
  readonly overview: boolean
}

export const cameraMode = createStore<CameraMode>(() => ({ overview: false }))

export function setOverview(overview: boolean): void {
  if (cameraMode.getState().overview !== overview) {
    cameraMode.setState({ overview })
  }
}
