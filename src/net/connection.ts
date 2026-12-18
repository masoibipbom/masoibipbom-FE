import type { ClientMessage } from '../protocol/generated/ClientMessage'
import type { ErrorCode } from '../protocol/generated/ErrorCode'
import type { ServerMessage } from '../protocol/generated/ServerMessage'
import {
  type ConnectionEnd,
  HEARTBEAT_INTERVAL_MS,
  PROTOCOL_VERSION,
  REQUEST_TIMEOUT_MS,
  endForCloseCode,
  reconnectDelayMs,
} from '../protocol/constants'
import { parseServerMessage } from '../protocol/guards'

export type ConnectionStatus = 'connecting' | 'open' | 'reconnecting' | 'closed'

export type RequestFailureCode = ErrorCode | 'disconnected' | 'timeout'

export type RequestResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly code: RequestFailureCode; readonly message: string }

export type SocketHandlers = {
  onOpen(): void
  onMessage(data: unknown): void
  onClose(code: number): void
}

export type SocketHandle = {
  send(data: string): void
  close(code: number): void
}

export type SocketFactory = (url: string, handlers: SocketHandlers) => SocketHandle

export const ABNORMAL_CLOSE = 1006
export const RESUME_PROBE_MS = 5_000
export const WELCOME_TIMEOUT_MS = 15_000
const NORMAL_CLOSE = 1000

export const browserSocketFactory: SocketFactory = (url, handlers) => {
  const socket = new WebSocket(url)
  socket.onopen = () => handlers.onOpen()
  socket.onmessage = (event) => handlers.onMessage(event.data)
  socket.onclose = (event) => handlers.onClose(event.code)
  return {
    send: (data) => socket.send(data),
    close: (code) => socket.close(code),
  }
}

export type RoomConnectionOptions = {
  readonly url: string
  readonly token: string
  readonly onMessage: (message: ServerMessage, receivedAt: number) => void
  readonly onStatus: (status: ConnectionStatus) => void
  readonly onEnd: (end: ConnectionEnd) => void
  readonly roomExists: () => Promise<boolean | null>
  readonly socketFactory?: SocketFactory
  readonly now?: () => number
  readonly requestTimeoutMs?: number
  readonly probeTimeoutMs?: number
  readonly welcomeTimeoutMs?: number
}

export type RoomConnection = {
  start(): void
  stop(): void
  resume(): void
  request(message: ClientMessage): Promise<RequestResult>
}

type Pending = {
  readonly resolve: (result: RequestResult) => void
  readonly timer: ReturnType<typeof setTimeout>
}

export function createRoomConnection(options: RoomConnectionOptions): RoomConnection {
  const factory = options.socketFactory ?? browserSocketFactory
  const now = options.now ?? Date.now
  const timeoutMs = options.requestTimeoutMs ?? REQUEST_TIMEOUT_MS
  const probeMs = options.probeTimeoutMs ?? RESUME_PROBE_MS
  const welcomeMs = options.welcomeTimeoutMs ?? WELCOME_TIMEOUT_MS
  const pending = new Map<string, Pending>()

  let socket: SocketHandle | null = null
  let generation = 0
  let attempt = 0
  let stopped = true
  let opened = false
  let ready = false
  let requestCounter = 0
  let heartbeat: ReturnType<typeof setInterval> | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let probeTimer: ReturnType<typeof setTimeout> | null = null
  let welcomeTimer: ReturnType<typeof setTimeout> | null = null

  function send(payload: object): void {
    socket?.send(JSON.stringify(payload))
  }

  function settle(reqId: string, result: RequestResult): void {
    const entry = pending.get(reqId)
    if (!entry) {
      return
    }
    clearTimeout(entry.timer)
    pending.delete(reqId)
    entry.resolve(result)
  }

  function failPending(): void {
    for (const reqId of [...pending.keys()]) {
      settle(reqId, {
        ok: false,
        code: 'disconnected',
        message: 'Mất kết nối trước khi server trả lời',
      })
    }
  }

  function stopHeartbeat(): void {
    if (heartbeat !== null) {
      clearInterval(heartbeat)
      heartbeat = null
    }
  }

  function stopProbe(): void {
    if (probeTimer !== null) {
      clearTimeout(probeTimer)
      probeTimer = null
    }
  }

  function cancelReconnect(): void {
    if (reconnectTimer !== null) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
  }

  function abandonSocket(): void {
    generation += 1
    stopHeartbeat()
    stopProbe()
    stopWelcomeWait()
    cancelReconnect()
    socket?.close(NORMAL_CLOSE)
    socket = null
    ready = false
    failPending()
  }

  function reconnectNow(): void {
    abandonSocket()
    attempt = 0
    open('reconnecting')
  }

  function finish(end: ConnectionEnd): void {
    stopped = true
    options.onStatus('closed')
    options.onEnd(end)
  }

  function scheduleReconnect(): void {
    const delay = reconnectDelayMs(attempt)
    attempt += 1
    options.onStatus('reconnecting')
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null
      if (!stopped) {
        open()
      }
    }, delay)
  }

  function dropSocket(code: number): void {
    const dropped = socket
    generation += 1
    handleClose(generation, code)
    dropped?.close(NORMAL_CLOSE)
  }

  function stopWelcomeWait(): void {
    if (welcomeTimer !== null) {
      clearTimeout(welcomeTimer)
      welcomeTimer = null
    }
  }

  function handleMessage(message: ServerMessage): void {
    switch (message.type) {
      case 'pong':
        return
      case 'closing':
        dropSocket(message.data.code)
        return
      case 'ack':
        if (message.data.req_id !== undefined) {
          settle(message.data.req_id, { ok: true })
        }
        return
      case 'error': {
        const reqId = message.data.req_id
        if (reqId !== undefined && pending.has(reqId)) {
          settle(reqId, { ok: false, code: message.data.code, message: message.data.message })
          return
        }
        options.onMessage(message, now())
        return
      }
      case 'welcome':
        stopWelcomeWait()
        ready = true
        attempt = 0
        options.onStatus('open')
        options.onMessage(message, now())
        return
      default:
        options.onMessage(message, now())
    }
  }

  function handleClose(current: number, code: number): void {
    if (current !== generation) {
      return
    }
    stopHeartbeat()
    stopProbe()
    stopWelcomeWait()
    socket = null
    ready = false
    failPending()
    if (stopped) {
      return
    }
    const end = endForCloseCode(code)
    if (end !== null) {
      finish(end)
      return
    }
    if (opened) {
      scheduleReconnect()
      return
    }
    void options.roomExists().then((exists) => {
      if (stopped || current !== generation) {
        return
      }
      if (exists === false) {
        finish('room_gone')
      } else {
        scheduleReconnect()
      }
    })
  }

  function open(status: ConnectionStatus = attempt === 0 ? 'connecting' : 'reconnecting'): void {
    generation += 1
    const current = generation
    opened = false
    ready = false
    options.onStatus(status)
    const handlers: SocketHandlers = {
      onOpen: () => {
        if (current !== generation) {
          return
        }
        opened = true
        send({ type: 'auth', data: { token: options.token, protocol_version: PROTOCOL_VERSION } })
        heartbeat = setInterval(() => send({ type: 'ping' }), HEARTBEAT_INTERVAL_MS)
        welcomeTimer = setTimeout(() => {
          welcomeTimer = null
          if (current === generation && !ready) {
            dropSocket(ABNORMAL_CLOSE)
          }
        }, welcomeMs)
      },
      onMessage: (data) => {
        if (current !== generation || typeof data !== 'string') {
          return
        }
        stopProbe()
        const message = parseServerMessage(data)
        if (message !== null) {
          handleMessage(message)
        }
      },
      onClose: (code) => handleClose(current, code),
    }
    try {
      socket = factory(options.url, handlers)
    } catch {
      socket = null
      handleClose(current, ABNORMAL_CLOSE)
    }
  }

  return {
    start() {
      if (!stopped) {
        return
      }
      stopped = false
      attempt = 0
      open()
    },
    stop() {
      if (stopped && socket === null && reconnectTimer === null) {
        return
      }
      stopped = true
      abandonSocket()
      options.onStatus('closed')
    },
    resume() {
      if (stopped) {
        return
      }
      if (reconnectTimer !== null) {
        reconnectNow()
        return
      }
      if (!ready || socket === null || probeTimer !== null) {
        return
      }
      const current = generation
      send({ type: 'ping' })
      probeTimer = setTimeout(() => {
        probeTimer = null
        if (!stopped && current === generation) {
          reconnectNow()
        }
      }, probeMs)
    },
    request(message) {
      if (!ready || socket === null) {
        return Promise.resolve({
          ok: false,
          code: 'disconnected',
          message: 'Chưa kết nối tới phòng',
        })
      }
      requestCounter += 1
      const reqId = `c-${requestCounter}`
      return new Promise<RequestResult>((resolve) => {
        const timer = setTimeout(
          () => settle(reqId, { ok: false, code: 'timeout', message: 'Server không trả lời kịp' }),
          timeoutMs,
        )
        pending.set(reqId, { resolve, timer })
        send({ ...message, req_id: reqId })
      })
    },
  }
}
