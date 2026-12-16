import type { RoleView } from '../protocol/generated/RoleView'

export const FLIP_SECS = 0.7
export const NAME_BAND = 0.26
export const CARD_HEIGHT = 3
export const CAMERA_FOV = 32
export const CAMERA_DISTANCE = 6
export const TITLE_HEIGHT = 0.12
export const TITLE_RAISE = 0.015
export const TITLE_FULL_SIZE_CHARS = 9.2
export const TITLE_DELAY_SECS = FLIP_SECS * 0.7

export type TitleLayout = {
  readonly cardShare: number
  readonly bottomShare: number
}

export function titleLayout(
  cardHeight = CARD_HEIGHT,
  fovDegrees = CAMERA_FOV,
  distance = CAMERA_DISTANCE,
): TitleLayout {
  const visible = 2 * distance * Math.tan((fovDegrees * Math.PI) / 360)
  const cardShare = Math.min(1, cardHeight / visible)
  return { cardShare, bottomShare: (1 - cardShare) / 2 + cardShare * (NAME_BAND / 2 + TITLE_RAISE) }
}

export function titleScale(title: string): number {
  return Math.min(1, TITLE_FULL_SIZE_CHARS / Math.max(1, title.length))
}

export type CardFace = RoleView | 'back'

export function cardArtUrl(face: CardFace): string {
  return `/cards/${face}.webp`
}

export function flipProgress(current: number, target: number, deltaSecs: number): number {
  const step = deltaSecs / FLIP_SECS
  if (current < target) {
    return Math.min(target, current + step)
  }
  return Math.max(target, current - step)
}

export function easeInOut(t: number): number {
  const clamped = Math.min(1, Math.max(0, t))
  return clamped < 0.5 ? 4 * clamped ** 3 : 1 - (-2 * clamped + 2) ** 3 / 2
}

export function cardRotation(progress: number): number {
  return Math.PI * easeInOut(progress)
}

export function cardLift(progress: number): number {
  return Math.sin(Math.PI * Math.min(1, Math.max(0, progress))) * 0.35
}
