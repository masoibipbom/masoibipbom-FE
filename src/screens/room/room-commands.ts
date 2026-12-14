import { createContext, useCallback, useContext, useState } from 'react'
import type { RequestResult } from '../../net/connection'
import { commandErrorText } from '../../lobby/messages'
import type { ClientMessage } from '../../protocol/generated/ClientMessage'

export type RoomCommands = {
  request(message: ClientMessage): Promise<RequestResult>
}

const notConnected: RoomCommands = {
  request: () =>
    Promise.resolve({ ok: false, code: 'disconnected', message: 'Chưa kết nối tới phòng' }),
}

export const RoomCommandsContext = createContext<RoomCommands>(notConnected)

export function useCommand() {
  const commands = useContext(RoomCommandsContext)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const send = useCallback(
    async (message: ClientMessage): Promise<boolean> => {
      setPending(true)
      setError(null)
      const result = await commands.request(message)
      setPending(false)
      if (!result.ok) {
        setError(commandErrorText(result.code))
      }
      return result.ok
    },
    [commands],
  )

  return { send, pending, error }
}
