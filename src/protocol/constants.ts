export const PROTOCOL_VERSION = 1
export const HEARTBEAT_INTERVAL_MS = 25_000
export const RECONNECT_BASE_MS = 1_000
export const RECONNECT_MAX_MS = 15_000
export const REQUEST_TIMEOUT_MS = 10_000

export const CloseCode = {
  AuthFailed: 4001,
  Kicked: 4002,
  SessionReplaced: 4003,
  RoomClosed: 4004,
  UnsupportedProtocolVersion: 4005,
  Left: 4006,
} as const

export type ConnectionEnd =
  | 'auth_failed'
  | 'kicked'
  | 'session_replaced'
  | 'room_closed'
  | 'reload_required'
  | 'left'
  | 'room_gone'

export function endForCloseCode(code: number): ConnectionEnd | null {
  switch (code) {
    case CloseCode.AuthFailed:
      return 'auth_failed'
    case CloseCode.Kicked:
      return 'kicked'
    case CloseCode.SessionReplaced:
      return 'session_replaced'
    case CloseCode.RoomClosed:
      return 'room_closed'
    case CloseCode.UnsupportedProtocolVersion:
      return 'reload_required'
    case CloseCode.Left:
      return 'left'
    default:
      return null
  }
}

export function reconnectDelayMs(attempt: number): number {
  const exponent = Math.max(0, Math.floor(attempt))
  return Math.min(RECONNECT_MAX_MS, RECONNECT_BASE_MS * 2 ** exponent)
}
