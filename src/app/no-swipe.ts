export const EDGE_PX = 16

type Point = {
  readonly x: number
  readonly y: number
}

export type SwipeGuardOptions = {
  readonly edgePx?: number
  readonly viewportWidth?: () => number
  readonly scrollTopAt?: (target: EventTarget | null) => number
}

function singleTouch(event: Event): Point | null {
  if (!('touches' in event)) {
    return null
  }
  const touches: unknown = event.touches
  if (
    typeof touches !== 'object' ||
    touches === null ||
    !('length' in touches) ||
    touches.length !== 1 ||
    !('0' in touches)
  ) {
    return null
  }
  const touch: unknown = touches[0]
  if (
    typeof touch !== 'object' ||
    touch === null ||
    !('clientX' in touch) ||
    !('clientY' in touch)
  ) {
    return null
  }
  const { clientX, clientY } = touch
  if (typeof clientX !== 'number' || typeof clientY !== 'number') {
    return null
  }
  return { x: clientX, y: clientY }
}

function isScroller(element: Element): boolean {
  const { overflowY } = getComputedStyle(element)
  return (
    (overflowY === 'auto' || overflowY === 'scroll') && element.scrollHeight > element.clientHeight
  )
}

export function nearestScrollTop(target: EventTarget | null): number {
  let node = target instanceof Element ? target : null
  while (node !== null && node !== document.body && node !== document.documentElement) {
    if (isScroller(node)) {
      return node.scrollTop
    }
    node = node.parentElement
  }
  return document.scrollingElement?.scrollTop ?? 0
}

export function isNearEdge(x: number, width: number, edgePx: number): boolean {
  return x < edgePx || x > width - edgePx
}

export function isPullDown(start: Point, current: Point): boolean {
  const dy = current.y - start.y
  return dy > 0 && dy > Math.abs(current.x - start.x)
}

export function blockSwipeNavigation(
  target: EventTarget = document,
  {
    edgePx = EDGE_PX,
    viewportWidth = () => window.innerWidth,
    scrollTopAt = nearestScrollTop,
  }: SwipeGuardOptions = {},
): () => void {
  let start: Point | null = null

  const onStart = (event: Event) => {
    start = singleTouch(event)
    if (start !== null && isNearEdge(start.x, viewportWidth(), edgePx)) {
      event.preventDefault()
    }
  }
  const onMove = (event: Event) => {
    const current = singleTouch(event)
    if (start === null || current === null || !isPullDown(start, current)) {
      return
    }
    if (scrollTopAt(event.target) <= 0) {
      event.preventDefault()
    }
  }
  const onEnd = () => {
    start = null
  }

  const options: AddEventListenerOptions = { passive: false }
  target.addEventListener('touchstart', onStart, options)
  target.addEventListener('touchmove', onMove, options)
  target.addEventListener('touchend', onEnd)
  target.addEventListener('touchcancel', onEnd)
  return () => {
    target.removeEventListener('touchstart', onStart, options)
    target.removeEventListener('touchmove', onMove, options)
    target.removeEventListener('touchend', onEnd)
    target.removeEventListener('touchcancel', onEnd)
  }
}
