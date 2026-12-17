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

export const FACE_MIME = 'image/jpeg'

export type RoomsApi = {
  createRoom(nickname: string): Promise<HttpResult<CreateRoomResponse>>
  joinRoom(code: string, nickname: string): Promise<HttpResult<JoinRoomResponse>>
  getRoom(code: string): Promise<HttpResult<RoomInfoResponse>>
  uploadFace(code: string, token: string, photo: Blob): Promise<HttpResult<null>>
  deleteFace(code: string, token: string): Promise<HttpResult<null>>
  getFace(code: string, token: string, playerId: string): Promise<HttpResult<Blob>>
}

export function createRoomsApi(httpBase: string, fetchImpl: FetchLike = fetch): RoomsApi {
  const roomsUrl = `${httpBase}/api/v1/rooms`
  const roomUrl = (code: string) => `${roomsUrl}/${encodeURIComponent(code)}`

  async function failureOf(response: Response): Promise<HttpFailure> {
    let body: unknown
    try {
      body = await response.json()
    } catch {
      body = null
    }
    if (!response.ok && isHttpErrorBody(body)) {
      return {
        kind: 'server',
        status: response.status,
        code: body.error.code,
        message: body.error.message,
      }
    }
    return { kind: 'unexpected', status: response.status }
  }

  async function send<T>(
    url: string,
    init: RequestInit,
    read: (response: Response) => Promise<HttpResult<T> | null>,
  ): Promise<HttpResult<T>> {
    let response: Response
    try {
      response = await fetchImpl(url, init)
    } catch {
      return { ok: false, failure: { kind: 'network' } }
    }
    if (response.ok) {
      const result = await read(response)
      if (result) {
        return result
      }
    }
    return { ok: false, failure: await failureOf(response) }
  }

  function call<T>(
    url: string,
    init: RequestInit,
    accept: (value: unknown) => value is T,
  ): Promise<HttpResult<T>> {
    return send(url, init, async (response) => {
      let body: unknown
      try {
        body = await response.clone().json()
      } catch {
        return null
      }
      return accept(body) ? { ok: true, data: body } : null
    })
  }

  const noContent = async (): Promise<HttpResult<null>> => ({ ok: true, data: null })

  function postNickname(nickname: string): RequestInit {
    return {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nickname }),
    }
  }

  function bearer(token: string): Record<string, string> {
    return { authorization: `Bearer ${token}` }
  }

  return {
    createRoom: (nickname) => call(roomsUrl, postNickname(nickname), isCreateRoomResponse),
    joinRoom: (code, nickname) =>
      call(`${roomUrl(code)}/players`, postNickname(nickname), isJoinRoomResponse),
    getRoom: (code) => call(roomUrl(code), { method: 'GET' }, isRoomInfoResponse),
    uploadFace: (code, token, photo) =>
      send(
        `${roomUrl(code)}/face`,
        { method: 'PUT', headers: { ...bearer(token), 'content-type': FACE_MIME }, body: photo },
        noContent,
      ),
    deleteFace: (code, token) =>
      send(`${roomUrl(code)}/face`, { method: 'DELETE', headers: bearer(token) }, noContent),
    getFace: (code, token, playerId) =>
      send(
        `${roomUrl(code)}/players/${encodeURIComponent(playerId)}/face`,
        { method: 'GET', headers: bearer(token), cache: 'no-store' },
        async (response) => {
          try {
            const photo = await response.blob()
            return photo.size > 0 ? { ok: true, data: photo } : null
          } catch {
            return null
          }
        },
      ),
  }
}

export function roomSocketUrl(wsBase: string, code: string): string {
  return `${wsBase}/api/v1/rooms/${encodeURIComponent(code)}/ws`
}
