import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'

const avatarCover = createStore<{ readonly covered: boolean }>()(() => ({ covered: false }))

export function setAvatarsCovered(covered: boolean): void {
  avatarCover.setState({ covered })
}

export function useAvatarsCovered(): boolean {
  return useStore(avatarCover, (state) => state.covered)
}
