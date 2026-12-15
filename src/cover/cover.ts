const SEEN_KEY = 'masoibipbom:cover-seen'

export const COVER_URL = '/cover.webp'
export const COVER_FADE_MS = 600

type SeenStorage = Pick<Storage, 'getItem' | 'setItem'>

export function shouldShowCover(pathname: string, storage: SeenStorage | null): boolean {
  if (pathname.startsWith('/room/')) {
    return false
  }
  try {
    return storage?.getItem(SEEN_KEY) !== '1'
  } catch {
    return true
  }
}

export function markCoverSeen(storage: SeenStorage | null): void {
  try {
    storage?.setItem(SEEN_KEY, '1')
  } catch {
    return
  }
}

export function tabStorage(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}
