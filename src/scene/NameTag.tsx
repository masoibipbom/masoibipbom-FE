import { type ReactNode, useEffect, useRef } from 'react'
import { Vector3 } from 'three'
import type { Placement } from './layout'
import { trackLabel } from './name-labels'
import styles from './Avatar.module.css'

type NameTagProps = {
  readonly placement: Placement
  readonly height: number
  readonly children: ReactNode
}

export function NameTag({ placement, height, children }: NameTagProps) {
  const tag = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!tag.current) {
      return undefined
    }
    return trackLabel({
      element: tag.current,
      anchor: new Vector3(placement.x, height, placement.z),
    })
  }, [placement, height])

  return (
    <span ref={tag} className={styles.tag}>
      {children}
    </span>
  )
}
