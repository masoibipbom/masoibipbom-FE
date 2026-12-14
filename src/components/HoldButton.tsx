import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { holdProgress, holdSecondsLeft, isHoldKey } from './hold'
import styles from './HoldButton.module.css'

type HoldButtonProps = {
  readonly durationMs: number
  readonly onComplete: () => void
  readonly children: ReactNode
  readonly holdingLabel: (secondsLeft: number) => string
  readonly variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  readonly size?: 'md' | 'sm'
  readonly busy?: boolean
  readonly disabled?: boolean
}

export function HoldButton({
  durationMs,
  onComplete,
  children,
  holdingLabel,
  variant = 'danger',
  size = 'sm',
  busy = false,
  disabled = false,
}: HoldButtonProps) {
  const [elapsed, setElapsed] = useState<number | null>(null)
  const startedAt = useRef<number | null>(null)
  const frame = useRef<number | null>(null)
  const complete = useRef(onComplete)

  useEffect(() => {
    complete.current = onComplete
  }, [onComplete])

  useEffect(
    () => () => {
      if (frame.current !== null) {
        cancelAnimationFrame(frame.current)
      }
    },
    [],
  )

  function stop(): void {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current)
      frame.current = null
    }
    startedAt.current = null
    setElapsed(null)
  }

  function tick(now: number): void {
    const start = startedAt.current
    if (start === null) {
      return
    }
    const passed = now - start
    if (passed >= durationMs) {
      stop()
      complete.current()
      return
    }
    setElapsed(passed)
    frame.current = requestAnimationFrame(tick)
  }

  function start(): void {
    if (disabled || busy || startedAt.current !== null) {
      return
    }
    startedAt.current = performance.now()
    setElapsed(0)
    frame.current = requestAnimationFrame(tick)
  }

  const holding = elapsed !== null
  const progress = holding ? holdProgress(elapsed, durationMs) : 0

  return (
    <Button
      variant={variant}
      size={size}
      busy={busy}
      disabled={disabled}
      className={styles.hold}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        start()
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onKeyDown={(event) => {
        if (isHoldKey(event.key)) {
          event.preventDefault()
          if (!event.repeat) {
            start()
          }
        }
      }}
      onKeyUp={(event) => {
        if (isHoldKey(event.key)) {
          stop()
        }
      }}
      onBlur={stop}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span className={styles.fill} style={{ transform: `scaleX(${progress})` }} aria-hidden />
      <span className={styles.label}>
        {holding ? holdingLabel(holdSecondsLeft(elapsed, durationMs)) : children}
      </span>
    </Button>
  )
}
