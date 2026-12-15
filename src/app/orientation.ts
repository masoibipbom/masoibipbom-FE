export const PHONE_MAX_SHORT_SIDE = 600

export type ScreenPose = {
  readonly landscape: boolean
  readonly coarsePointer: boolean
  readonly shortSide: number
}

export function isSidewaysPhone({ landscape, coarsePointer, shortSide }: ScreenPose): boolean {
  return landscape && coarsePointer && shortSide < PHONE_MAX_SHORT_SIDE
}

function landscapeQuery(): MediaQueryList {
  return window.matchMedia('(orientation: landscape)')
}

function screenOrientation(): ScreenOrientation | null {
  return 'orientation' in screen ? screen.orientation : null
}

export function phoneIsSideways(): boolean {
  return isSidewaysPhone({
    landscape: screenOrientation()?.type.startsWith('landscape') ?? landscapeQuery().matches,
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    shortSide: Math.min(screen.width, screen.height),
  })
}

export function watchOrientation(onChange: () => void): () => void {
  const query = landscapeQuery()
  const orientation = screenOrientation()
  query.addEventListener('change', onChange)
  orientation?.addEventListener('change', onChange)
  window.addEventListener('resize', onChange)
  return () => {
    query.removeEventListener('change', onChange)
    orientation?.removeEventListener('change', onChange)
    window.removeEventListener('resize', onChange)
  }
}

export async function tryLockPortrait(orientation: object | null): Promise<boolean> {
  if (orientation === null || !('lock' in orientation) || typeof orientation.lock !== 'function') {
    return false
  }
  try {
    await orientation.lock('portrait')
    return true
  } catch {
    return false
  }
}
