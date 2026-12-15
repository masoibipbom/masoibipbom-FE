const GUARD_KEY = 'swipeGuard'

export type HistoryLike = {
  readonly state: unknown
  pushState(data: unknown, unused: string, url?: string | URL | null): void
}

export type WindowLike = {
  readonly history: HistoryLike
  readonly location: { readonly href: string }
  addEventListener(type: 'popstate', listener: () => void): void
  removeEventListener(type: 'popstate', listener: () => void): void
}

export function isGuarded(state: unknown): boolean {
  return (
    typeof state === 'object' && state !== null && GUARD_KEY in state && state[GUARD_KEY] === true
  )
}

export function ensureGuardEntry(history: HistoryLike, url: string): void {
  const current = history.state
  if (isGuarded(current)) {
    return
  }
  const base = typeof current === 'object' && current !== null ? current : {}
  history.pushState({ ...base, [GUARD_KEY]: true }, '', url)
}

export function guardHistory(win: WindowLike): () => void {
  const onPop = () => ensureGuardEntry(win.history, win.location.href)
  win.addEventListener('popstate', onPop)
  return () => win.removeEventListener('popstate', onPop)
}
