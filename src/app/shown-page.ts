import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'

export type BackdropKind = 'night' | 'village'

export function backdropFor(pathname: string): BackdropKind {
  return pathname.startsWith('/room/') ? 'village' : 'night'
}

export const shownPage = createStore<{ readonly pathname: string }>(() => ({
  pathname: typeof window === 'undefined' ? '/' : window.location.pathname,
}))

export function showPage(pathname: string): void {
  if (shownPage.getState().pathname !== pathname) {
    shownPage.setState({ pathname })
  }
}

export function useShownBackdrop(): BackdropKind {
  return useStore(shownPage, (state) => backdropFor(state.pathname))
}
