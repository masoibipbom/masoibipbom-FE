import { isChatPhrase } from '../chat/phrases'
import type { CreateRoomResponse } from './generated/CreateRoomResponse'
import type { HttpErrorBody } from './generated/HttpErrorBody'
import type { JoinRoomResponse } from './generated/JoinRoomResponse'
import type { RoomInfoResponse } from './generated/RoomInfoResponse'
import type { ServerMessage } from './generated/ServerMessage'

type JsonObject = Record<string, unknown>

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasString(value: JsonObject, key: string): boolean {
  return typeof value[key] === 'string'
}

function hasNumber(value: JsonObject, key: string): boolean {
  return typeof value[key] === 'number'
}

export function isServerMessage(value: unknown): value is ServerMessage {
  if (!isObject(value) || typeof value.type !== 'string') {
    return false
  }
  const data = value.data
  switch (value.type) {
    case 'pong':
      return true
    case 'welcome':
      return isObject(data) && hasNumber(data, 'protocol_version') && hasString(data, 'player_id')
    case 'state':
      return isObject(data) && hasNumber(data, 'version') && hasString(data, 'server_time')
    case 'cutscene':
      return isObject(data) && hasString(data, 'id')
    case 'chat':
      return isObject(data) && hasString(data, 'player_id') && isChatPhrase(data.phrase)
    case 'film':
      return isObject(data) && Array.isArray(data.players) && Array.isArray(data.entries)
    case 'ack':
      return isObject(data)
    case 'error':
      return isObject(data) && hasString(data, 'code') && hasString(data, 'message')
    case 'closing':
      return isObject(data) && hasNumber(data, 'code') && hasString(data, 'reason')
    default:
      return false
  }
}

export function parseServerMessage(text: string): ServerMessage | null {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  return isServerMessage(value) ? value : null
}

export function isCreateRoomResponse(value: unknown): value is CreateRoomResponse {
  return (
    isObject(value) &&
    hasString(value, 'code') &&
    hasString(value, 'player_id') &&
    hasString(value, 'token')
  )
}

export function isJoinRoomResponse(value: unknown): value is JoinRoomResponse {
  return isObject(value) && hasString(value, 'player_id') && hasString(value, 'token')
}

export function isRoomInfoResponse(value: unknown): value is RoomInfoResponse {
  return (
    isObject(value) &&
    hasString(value, 'code') &&
    hasString(value, 'status') &&
    hasNumber(value, 'player_count') &&
    hasNumber(value, 'max_players')
  )
}

export function isHttpErrorBody(value: unknown): value is HttpErrorBody {
  return (
    isObject(value) &&
    isObject(value.error) &&
    hasString(value.error, 'code') &&
    hasString(value.error, 'message')
  )
}
