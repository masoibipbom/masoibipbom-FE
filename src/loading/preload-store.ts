import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import type { Asset } from './assets'
import { type AssetLoaders, type PreloadProgress, preloadAssets } from './preload'

export type PreloadSnapshot = PreloadProgress & {
  readonly started: boolean
  readonly finished: boolean
}

export function createPreloadStore() {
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
    return preloadAssets(assets, loaders, (progress) => store.setState(progress)).then(() =>
      store.setState({ finished: true }),
    )
  }
  return { store, start }
}

export const roomPreload = createPreloadStore()

export function useRoomPreload<T>(select: (snapshot: PreloadSnapshot) => T): T {
  return useStore(roomPreload.store, select)
}
