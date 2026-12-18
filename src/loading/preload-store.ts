import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import type { Asset } from './assets'
import {
  type AssetLoaders,
  FULL_SPEED,
  type Pacing,
  type PreloadProgress,
  LOAD_SPEED,
  VIDEO_CONCURRENCY,
  paced,
  preloadAssets,
} from './preload'

export type PreloadSnapshot = PreloadProgress & {
  readonly started: boolean
  readonly finished: boolean
}

export function createPreloadStore(pacing: () => Pacing = () => FULL_SPEED) {
  const store = createStore<PreloadSnapshot>(() => ({
    started: false,
    finished: false,
    done: 0,
    total: 0,
  }))
  const start = (assets: readonly Asset[], loaders: AssetLoaders): Promise<void> => {
    if (store.getState().started) {
      return Promise.resolve()
    }
    store.setState({ started: true })
    return preloadAssets(
      assets,
      loaders,
      (progress) => store.setState(progress),
      VIDEO_CONCURRENCY,
      pacing(),
    ).then(() => store.setState({ finished: true }))
  }
  return { store, start }
}

export const roomPreload = createPreloadStore(() => paced(LOAD_SPEED))

export function useRoomPreload<T>(select: (snapshot: PreloadSnapshot) => T): T {
  return useStore(roomPreload.store, select)
}

export const startPreload = createPreloadStore(() => paced(LOAD_SPEED))

export function useStartPreload<T>(select: (snapshot: PreloadSnapshot) => T): T {
  return useStore(startPreload.store, select)
}
