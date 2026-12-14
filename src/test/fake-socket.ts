import type { SocketFactory, SocketHandlers } from '../net/connection'

export type FakeSocket = {
  readonly url: string
  readonly handlers: SocketHandlers
  readonly sent: unknown[]
  closedWith: number | null
}

export function fakeSockets(): {
  readonly factory: SocketFactory
  readonly sockets: FakeSocket[]
  latest(): FakeSocket
} {
  const sockets: FakeSocket[] = []
  return {
    sockets,
    factory: (url, handlers) => {
      const socket: FakeSocket = { url, handlers, sent: [], closedWith: null }
      sockets.push(socket)
      return {
        send: (data) => {
          socket.sent.push(JSON.parse(data))
        },
        close: (code) => {
          socket.closedWith = code
        },
      }
    },
    latest() {
      const socket = sockets.at(-1)
      if (socket === undefined) {
        throw new Error('chưa có socket nào được mở')
      }
      return socket
    },
  }
}

export function serverSends(socket: FakeSocket, message: unknown): void {
  socket.handlers.onMessage(JSON.stringify(message))
}
