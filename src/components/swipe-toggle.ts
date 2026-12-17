import { type PointerEvent, useRef } from 'react'

export const SWIPE_PX = 24

export type OpensToward = 'up' | 'down'

export type SwipeIntent = 'open' | 'close' | 'swiped' | 'tap'

export function swipeIntent(deltaY: number, opensToward: OpensToward, open: boolean): SwipeIntent {
  if (Math.abs(deltaY) < SWIPE_PX) {
    return 'tap'
  }
  const towardOpen = opensToward === 'up' ? deltaY < 0 : deltaY > 0
  if (towardOpen) {
    return open ? 'swiped' : 'open'
  }
  return open ? 'close' : 'swiped'
}

type SwipeToggle = {
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void
  readonly onPointerUp: (event: PointerEvent<HTMLElement>) => void
  readonly onPointerCancel: () => void
  readonly onClick: () => void
}

export function useSwipeToggle(
  open: boolean,
  setOpen: (open: boolean) => void,
  opensToward: OpensToward,
): SwipeToggle {
  const start = useRef<number | null>(null)
  const swallowClick = useRef(false)

  return {
    onPointerDown: (event) => {
      start.current = event.clientY
      swallowClick.current = false
      event.currentTarget.setPointerCapture?.(event.pointerId)
    },
    onPointerUp: (event) => {
      if (start.current === null) {
        return
      }
      const intent = swipeIntent(event.clientY - start.current, opensToward, open)
      start.current = null
      if (intent === 'tap') {
        return
      }
      swallowClick.current = true
      if (intent !== 'swiped') {
        setOpen(intent === 'open')
      }
    },
    onPointerCancel: () => {
      start.current = null
    },
    onClick: () => {
      if (swallowClick.current) {
        swallowClick.current = false
        return
      }
      setOpen(!open)
    },
  }
}
