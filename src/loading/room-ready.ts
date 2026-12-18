import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'

export const roomReady = createStore<{ readonly ready: boolean }>(() => ({ ready: false }))

export function setRoomReady(ready: boolean): void {
  if (roomReady.getState().ready !== ready) {
    roomReady.setState({ ready })
  }
}

export function useRoomReady(): boolean {
  return useStore(roomReady, (state) => state.ready)
}
