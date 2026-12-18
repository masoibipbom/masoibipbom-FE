import gsap from 'gsap'
import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import {
  SPIN_TURNS,
  WHEEL_RADIUS,
  landingRotation,
  restingRotation,
  resultKey,
  segmentPath,
  wheelLabel,
  wheelSegments,
} from '../../../game/spin'
import styles from './SpinWheel.module.css'

const SPIN_SECS = 3.2
const PAUSE_BETWEEN_SECS = 0.5

type SpinWheelProps = {
  readonly ids: readonly string[]
  readonly name: (id: string) => string
  readonly result: readonly string[] | null
  readonly onSettled: (key: string) => void
}

export function SpinWheel({ ids, name, result, onSettled }: SpinWheelProps) {
  const group = useRef<SVGGElement>(null)
  const rotation = useRef(0)
  const initialKey = useRef(resultKey(result))
  const [landed, setLanded] = useState<readonly string[]>(result ?? [])
  const segments = wheelSegments(ids)
  const key = resultKey(result)

  const play = useEffectEvent((element: SVGGElement): gsap.core.Timeline | null => {
    if (result === null || key === null) {
      return null
    }
    const centers = result.flatMap((id) => segments.find((segment) => segment.id === id) ?? [])
    const last = centers.at(-1)
    if (last === undefined) {
      return null
    }
    if (key === initialKey.current) {
      rotation.current = restingRotation(last.center)
      gsap.set(element, { rotation: rotation.current, svgOrigin: '0 0' })
      return null
    }
    const timeline = gsap.timeline({ onComplete: () => onSettled(key) })
    centers.forEach((segment, index) => {
      const target = landingRotation(rotation.current, segment.center, SPIN_TURNS)
      rotation.current = target
      timeline.to(
        element,
        {
          rotation: target,
          svgOrigin: '0 0',
          duration: SPIN_SECS,
          ease: 'power3.out',
        },
        index === 0 ? undefined : `+=${PAUSE_BETWEEN_SECS}`,
      )
      timeline.call(() => setLanded(result.slice(0, index + 1)))
    })
    return timeline
  })

  useLayoutEffect(() => {
    const element = group.current
    if (!element) {
      return
    }
    const timeline = play(element)
    return () => {
      timeline?.kill()
    }
  }, [key])

  const labelRadius = WHEEL_RADIUS * 0.58

  return (
    <div className={styles.wheel}>
      <svg viewBox="-112 -120 224 232" role="img" aria-label="Vòng quay">
        <circle className={styles.rim} r={WHEEL_RADIUS + 6} />
        <g ref={group}>
          {segments.length === 1 ? (
            <circle
              className={styles.segment}
              r={WHEEL_RADIUS}
              data-landed={landed.includes(segments[0]?.id ?? '')}
            />
          ) : (
            segments.map((segment, index) => (
              <path
                key={segment.id}
                className={styles.segment}
                d={segmentPath(segment)}
                data-alt={index % 2 === 1}
                data-landed={landed.includes(segment.id)}
              />
            ))
          )}
          {segments.map((segment) => (
            <text
              key={segment.id}
              className={styles.label}
              transform={`rotate(${segment.center - 90}) translate(${labelRadius} 0)`}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {wheelLabel(name(segment.id))}
            </text>
          ))}
        </g>
        <circle className={styles.hub} r={11} />
        <path className={styles.pointer} d="M -10 -118 L 10 -118 L 0 -96 Z" />
      </svg>
    </div>
  )
}
