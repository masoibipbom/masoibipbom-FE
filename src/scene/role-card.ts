import type { RoleView } from '../protocol/generated/RoleView'

export const FLIP_SECS = 0.7
export const NAME_BAND = 0.26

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

export function fitFontSize(
  text: string,
  maxWidth: number,
  start: number,
  min: number,
  measure: (text: string, size: number) => number,
): number {
  let size = start
  while (size > min && measure(text, size) > maxWidth) {
    size -= 2
  }
  return Math.max(min, size)
}
