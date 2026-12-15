import gsap from 'gsap'
import { useEffect } from 'react'
import {
  cameraSpin,
  isHorizontalSwipe,
  SPIN_SAMPLE_MS,
  spinPerPixel,
} from '../../scene/camera-spin'

type Drag = {
  readonly pointerId: number
  readonly startX: number
  readonly startY: number
  lastX: number
  lastTime: number
  spinning: boolean
}

function onSceneSurface(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.tagName === 'MAIN'
}

export function useSceneSpin(): void {
  useEffect(() => {
    let drag: Drag | null = null

    const down = (event: PointerEvent) => {
      if (!event.isPrimary || drag || !onSceneSurface(event.target)) {
        return
      }
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastTime: event.timeStamp,
        spinning: false,
      }
    }

    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) {
        return
      }
      if (!drag.spinning) {
        if (!isHorizontalSwipe(event.clientX - drag.startX, event.clientY - drag.startY)) {
          return
        }
        drag.spinning = true
        drag.lastX = event.clientX
        drag.lastTime = event.timeStamp
        gsap.killTweensOf(cameraSpin)
        cameraSpin.dragging = true
        cameraSpin.velocity = 0
        return
      }
      const turn = -(event.clientX - drag.lastX) * spinPerPixel(window.innerWidth)
      const elapsed = Math.max(1, event.timeStamp - drag.lastTime)
      cameraSpin.angle += turn
      cameraSpin.velocity = cameraSpin.velocity * 0.4 + (turn / elapsed) * 1000 * 0.6
      drag.lastX = event.clientX
      drag.lastTime = event.timeStamp
    }

    const end = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) {
        return
      }
      if (drag.spinning && event.timeStamp - drag.lastTime > SPIN_SAMPLE_MS) {
        cameraSpin.velocity = 0
      }
      cameraSpin.dragging = false
      drag = null
    }

    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    document.documentElement.dataset.sceneSpin = 'true'
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      delete document.documentElement.dataset.sceneSpin
      cameraSpin.dragging = false
    }
  }, [])
}
