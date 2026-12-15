import gsap from 'gsap'
import { type RefObject, useCallback, useLayoutEffect, useRef, useState } from 'react'

export const MOTION_SECS = 0.28

export type Presence = {
  readonly mounted: boolean
  readonly closing: boolean
  readonly exited: () => void
}

export function usePresence(open: boolean): Presence {
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) {
    setMounted(true)
  }
  const exited = useCallback(() => setMounted(false), [])
  return { mounted, closing: mounted && !open, exited }
}

function parentGap(element: HTMLElement): number {
  const parent = element.parentElement
  if (!parent) {
    return 0
  }
  const gap = Number.parseFloat(getComputedStyle(parent).rowGap)
  return Number.isFinite(gap) ? gap : 0
}

export function useCollapseMotion(open: boolean): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) {
      return
    }
    const closedMargin = -parentGap(element)
    if (first.current) {
      first.current = false
      if (!open) {
        gsap.set(element, { height: 0, opacity: 0, marginTop: closedMargin })
      }
      return
    }
    const tween = open
      ? gsap.fromTo(
          element,
          { height: element.offsetHeight, marginTop: closedMargin },
          {
            height: 'auto',
            opacity: 1,
            marginTop: 0,
            duration: MOTION_SECS,
            ease: 'power2.out',
            overwrite: true,
            onComplete: () => {
              gsap.set(element, { clearProps: 'height,marginTop,opacity' })
            },
          },
        )
      : gsap.to(element, {
          height: 0,
          opacity: 0,
          marginTop: closedMargin,
          duration: MOTION_SECS,
          ease: 'power2.inOut',
          overwrite: true,
        })
    return () => {
      tween.kill()
    }
  }, [open])

  return ref
}

export function useOverlayMotion(closing: boolean, onExited: () => void) {
  const overlay = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      if (overlay.current) {
        gsap.from(overlay.current, { opacity: 0, duration: MOTION_SECS, ease: 'power1.out' })
      }
      if (panel.current) {
        gsap.from(panel.current, {
          opacity: 0,
          y: 18,
          scale: 0.96,
          duration: MOTION_SECS,
          ease: 'power2.out',
        })
      }
    })
    return () => context.revert()
  }, [])

  useLayoutEffect(() => {
    if (!closing) {
      return
    }
    if (!overlay.current) {
      onExited()
      return
    }
    const target = overlay.current
    const context = gsap.context(() => {
      if (panel.current) {
        gsap.to(panel.current, {
          opacity: 0,
          y: 18,
          scale: 0.96,
          duration: MOTION_SECS,
          ease: 'power2.in',
        })
      }
      gsap.to(target, {
        opacity: 0,
        duration: MOTION_SECS,
        ease: 'power1.in',
        onComplete: onExited,
      })
    })
    return () => context.revert()
  }, [closing, onExited])

  return { overlay, panel }
}
