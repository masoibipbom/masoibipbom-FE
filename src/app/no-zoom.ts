const GESTURE_EVENTS = ['gesturestart', 'gesturechange', 'gestureend'] as const

function hasMultiTouch(event: Event): boolean {
  if (!('touches' in event)) {
    return false
  }
  const touches = event.touches
  return (
    typeof touches === 'object' &&
    touches !== null &&
    'length' in touches &&
    typeof touches.length === 'number' &&
    touches.length > 1
  )
}

function isZoomWheel(event: Event): boolean {
  return 'ctrlKey' in event && event.ctrlKey === true
}

export function blockZoom(target: EventTarget = document): () => void {
  const block = (event: Event) => {
    event.preventDefault()
  }
  const blockPinch = (event: Event) => {
    if (hasMultiTouch(event)) {
      event.preventDefault()
    }
  }
  const blockWheel = (event: Event) => {
    if (isZoomWheel(event)) {
      event.preventDefault()
    }
  }
  const options: AddEventListenerOptions = { passive: false }
  GESTURE_EVENTS.forEach((name) => target.addEventListener(name, block, options))
  target.addEventListener('touchmove', blockPinch, options)
  target.addEventListener('wheel', blockWheel, options)
  return () => {
    GESTURE_EVENTS.forEach((name) => target.removeEventListener(name, block, options))
    target.removeEventListener('touchmove', blockPinch, options)
    target.removeEventListener('wheel', blockWheel, options)
  }
}
