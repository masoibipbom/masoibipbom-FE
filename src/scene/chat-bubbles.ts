import { type LabelBox, type Shift, spreadLabels } from './label-spread'

export const BUBBLE_MAX_SHIFT = 64

type TrackedBubble = {
  readonly holder: HTMLElement
  readonly bubble: HTMLElement
  shift: Shift
}

const bubbles = new Set<TrackedBubble>()

export function trackBubble(holder: HTMLElement, bubble: HTMLElement): () => void {
  const tracked: TrackedBubble = { holder, bubble, shift: { x: 0, y: 0 } }
  bubbles.add(tracked)
  return () => {
    bubbles.delete(tracked)
  }
}

type Rect = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>

export function unshiftedBox(rect: Rect, shift: Shift): LabelBox {
  return {
    x: rect.left + rect.width / 2 - shift.x,
    y: rect.top + rect.height / 2 - shift.y,
    width: rect.width,
    height: rect.height,
  }
}

export function arrangeBubbles(): void {
  const seen = [...bubbles].flatMap((tracked) => {
    const rect = tracked.bubble.getBoundingClientRect()
    return rect.width > 0 ? [{ tracked, box: unshiftedBox(rect, tracked.shift) }] : []
  })
  if (seen.length === 0) {
    return
  }
  const shifts = spreadLabels(
    seen.map(({ box }) => box),
    BUBBLE_MAX_SHIFT,
  )
  seen.forEach(({ tracked }, index) => {
    const shift = shifts[index]
    if (shift) {
      tracked.shift = shift
      tracked.holder.style.translate = `${shift.x.toFixed(1)}px ${shift.y.toFixed(1)}px`
    }
  })
}
