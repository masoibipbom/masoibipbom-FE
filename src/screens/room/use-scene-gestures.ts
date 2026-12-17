import gsap from 'gsap'
import { useEffect } from 'react'
import {
  cameraSpin,
  dragAxis,
  type DragAxis,
  SPIN_SAMPLE_MS,
  spinPerPixel,
} from '../../scene/camera-spin'
import { cameraView, clampTilt, pinchZoom, tiltPerPixel, wheelZoom } from '../../scene/camera-view'

type Point = {
  x: number
  y: number
}

type Drag = {
  readonly pointerId: number
  readonly startX: number
  readonly startY: number
  lastX: number
  lastY: number
  lastTime: number
  axis: DragAxis | null
}

type Pinch = {
  readonly startGap: number
  readonly startZoom: number
}

function onSceneSurface(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.tagName === 'MAIN'
}

function gapBetween(points: ReadonlyMap<number, Point>): number {
  const [first, second] = [...points.values()]
  return first && second ? Math.hypot(first.x - second.x, first.y - second.y) : 0
}

function holdCamera(): void {
  gsap.killTweensOf(cameraSpin)
  gsap.killTweensOf(cameraView)
  cameraSpin.dragging = true
  cameraSpin.velocity = 0
}

export function useSceneGestures(): void {
  useEffect(() => {
    const points = new Map<number, Point>()
    let drag: Drag | null = null
    let pinch: Pinch | null = null

    const down = (event: PointerEvent) => {
      if (points.size >= 2 || !onSceneSurface(event.target)) {
        return
      }
      points.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (points.size === 1) {
        drag = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          lastX: event.clientX,
          lastY: event.clientY,
          lastTime: event.timeStamp,
          axis: null,
        }
        return
      }
      drag = null
      holdCamera()
      pinch = { startGap: gapBetween(points), startZoom: cameraView.zoom }
    }

    const move = (event: PointerEvent) => {
      const point = points.get(event.pointerId)
      if (!point) {
        return
      }
      point.x = event.clientX
      point.y = event.clientY
      if (pinch) {
        if (points.size === 2) {
          cameraView.zoom = pinchZoom(pinch.startZoom, pinch.startGap, gapBetween(points))
        }
        return
      }
      if (!drag || event.pointerId !== drag.pointerId) {
        return
      }
      if (drag.axis === null) {
        const axis = dragAxis(event.clientX - drag.startX, event.clientY - drag.startY)
        if (axis === null) {
          return
        }
        drag.axis = axis
        drag.lastX = event.clientX
        drag.lastY = event.clientY
        drag.lastTime = event.timeStamp
        holdCamera()
        return
      }
      if (drag.axis === 'tilt') {
        cameraView.tilt = clampTilt(
          cameraView.tilt + (event.clientY - drag.lastY) * tiltPerPixel(window.innerHeight),
        )
        drag.lastY = event.clientY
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
      if (!points.delete(event.pointerId)) {
        return
      }
      if (pinch) {
        if (points.size === 0) {
          pinch = null
          cameraSpin.dragging = false
        }
        return
      }
      if (!drag || event.pointerId !== drag.pointerId) {
        return
      }
      if (drag.axis !== 'spin' || event.timeStamp - drag.lastTime > SPIN_SAMPLE_MS) {
        cameraSpin.velocity = 0
      }
      cameraSpin.dragging = false
      drag = null
    }

    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || !onSceneSurface(event.target)) {
        return
      }
      event.preventDefault()
      gsap.killTweensOf(cameraView)
      cameraView.zoom = wheelZoom(cameraView.zoom, event.deltaY)
    }

    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    window.addEventListener('wheel', wheel, { passive: false })
    document.documentElement.dataset.sceneGestures = 'true'
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      window.removeEventListener('wheel', wheel)
      delete document.documentElement.dataset.sceneGestures
      cameraSpin.dragging = false
    }
  }, [])
}
