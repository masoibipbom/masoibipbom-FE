export const COVER_FADE_MS = 600

export function shouldShowCover(pathname: string): boolean {
  return !pathname.startsWith('/room/')
}
