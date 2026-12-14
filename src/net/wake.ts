export type VisibilitySource = EventTarget & { readonly visibilityState: DocumentVisibilityState }

export function watchWake(
  onWake: () => void,
  page: VisibilitySource = document,
  network: EventTarget = window,
): () => void {
  const onVisibility = () => {
    if (page.visibilityState === 'visible') {
      onWake()
    }
  }
  page.addEventListener('visibilitychange', onVisibility)
  network.addEventListener('online', onWake)
  network.addEventListener('pageshow', onWake)
  return () => {
    page.removeEventListener('visibilitychange', onVisibility)
    network.removeEventListener('online', onWake)
    network.removeEventListener('pageshow', onWake)
  }
}
