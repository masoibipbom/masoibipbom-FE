import type { CreateRoomResponse } from '../protocol/generated/CreateRoomResponse'
import type { HttpErrorCode } from '../protocol/generated/HttpErrorCode'
import type { JoinRoomResponse } from '../protocol/generated/JoinRoomResponse'
import type { RoomInfoResponse } from '../protocol/generated/RoomInfoResponse'
import {
  isCreateRoomResponse,
  isHttpErrorBody,
  isJoinRoomResponse,
  isRoomInfoResponse,
} from '../protocol/guards'

export type HttpFailure =
  | {
      readonly kind: 'server'
      readonly status: number
      readonly code: HttpErrorCode
      readonly message: string
    }
  | { readonly kind: 'network' }
  | { readonly kind: 'unexpected'; readonly status: number }

export type HttpResult<T> =
  { readonly ok: true; readonly data: T } | { readonly ok: false; readonly failure: HttpFailure }

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

export type RoomsApi = {
  createRoom(nickname: string): Promise<HttpResult<CreateRoomResponse>>
  joinRoom(code: string, nickname: string): Promise<HttpResult<JoinRoomResponse>>
  getRoom(code: string): Promise<HttpResult<RoomInfoResponse>>
}

export function createRoomsApi(httpBase: string, fetchImpl: FetchLike = fetch): RoomsApi {
  const roomsUrl = `${httpBase}/api/v1/rooms`

  async function call<T>(
    url: string,
    init: RequestInit,
    accept: (value: unknown) => value is T,
  ): Promise<HttpResult<T>> {
    let response: Response
    try {
      response = await fetchImpl(url, init)
    } catch {
      return { ok: false, failure: { kind: 'network' } }
    }
    let body: unknown
    try {
      body = await response.json()
    } catch {
      body = null
    }
    if (response.ok && accept(body)) {
      return { ok: true, data: body }
    }
    if (!response.ok && isHttpErrorBody(body)) {
      return {
        ok: false,
        failure: {
          kind: 'server',
          status: response.status,
          code: body.error.code,
          message: body.error.message,
        },
      }
    }
    return { ok: false, failure: { kind: 'unexpected', status: response.status } }
  }

  function postNickname(nickname: string): RequestInit {
    return {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nickname }),
    }
  }

  return {
    createRoom: (nickname) => call(roomsUrl, postNickname(nickname), isCreateRoomResponse),
    joinRoom: (code, nickname) => {
      const url = `${roomsUrl}/${encodeURIComponent(code)}/players`
      return call(url, postNickname(nickname), isJoinRoomResponse)
    },
    getRoom: (code) =>
      call(`${roomsUrl}/${encodeURIComponent(code)}`, { method: 'GET' }, isRoomInfoResponse),
  }
}

export function roomSocketUrl(wsBase: string, code: string): string {
  return `${wsBase}/api/v1/rooms/${encodeURIComponent(code)}/ws`
}
