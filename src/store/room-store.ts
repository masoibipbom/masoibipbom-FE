import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import type { ConnectionStatus } from '../net/connection'
import type { ConnectionEnd } from '../protocol/constants'
import type { Cutscene } from '../protocol/generated/Cutscene'
import type { ErrorCode } from '../protocol/generated/ErrorCode'
import type { ServerMessage } from '../protocol/generated/ServerMessage'
import type { StateView } from '../protocol/generated/StateView'
import { clockOffsetMs } from './clock'

export type RoomError = {
  readonly code: ErrorCode
  readonly message: string
}

export type RoomSnapshot = {
  readonly status: ConnectionStatus | 'idle'
  readonly end: ConnectionEnd | null
  readonly playerId: string | null
  readonly view: StateView | null
  readonly clockOffsetMs: number
  readonly cutscenes: readonly Cutscene[]
  readonly cutsceneSeq: number
  readonly lastError: RoomError | null
}

export type RoomActions = {
  receive(message: ServerMessage, receivedAt: number): void
  setStatus(status: ConnectionStatus): void
  setEnd(end: ConnectionEnd): void
  shiftCutscene(): void
  clearError(): void
  reset(): void
}

export type RoomState = RoomSnapshot & RoomActions

const initialSnapshot: RoomSnapshot = {
  status: 'idle',
  end: null,
  playerId: null,
  view: null,
  clockOffsetMs: 0,
  cutscenes: [],
  cutsceneSeq: 0,
  lastError: null,
}

export function applyServerMessage(
  current: RoomSnapshot,
  message: ServerMessage,
  receivedAt: number,
): Partial<RoomSnapshot> {
  switch (message.type) {
    case 'welcome':
      return { playerId: message.data.player_id }
    case 'state':
      if (current.view !== null && message.data.version < current.view.version) {
        return {}
      }
      return {
        view: message.data,
        clockOffsetMs: clockOffsetMs(message.data.server_time, receivedAt),
      }
    case 'cutscene':
      return { cutscenes: [...current.cutscenes, message.data.id] }
    case 'error':
      return { lastError: { code: message.data.code, message: message.data.message } }
    case 'ack':
    case 'pong':
      return {}
  }
}

export function createRoomStore() {
  return createStore<RoomState>()((set) => ({
    ...initialSnapshot,
    receive: (message, receivedAt) =>
      set((current) => applyServerMessage(current, message, receivedAt)),
    setStatus: (status) => set({ status }),
    setEnd: (end) => set({ end }),
    shiftCutscene: () =>
      set((current) =>
        current.cutscenes.length === 0
          ? {}
          : { cutscenes: current.cutscenes.slice(1), cutsceneSeq: current.cutsceneSeq + 1 },
      ),
    clearError: () => set({ lastError: null }),
    reset: () => set(initialSnapshot),
  }))
}

export type RoomStore = ReturnType<typeof createRoomStore>

export const roomStore = createRoomStore()

export function useRoom<T>(selector: (state: RoomState) => T): T {
  return useStore(roomStore, selector)
}
