import type { ReactNode } from 'react'
import { useCollapseMotion } from './motion'
import styles from './Collapse.module.css'

type CollapseProps = {
  readonly open: boolean
  readonly id?: string
  readonly shrink?: boolean
  readonly children: ReactNode
}

export function Collapse({ open, id, shrink = false, children }: CollapseProps) {
  const ref = useCollapseMotion(open)
  return (
    <div
      ref={ref}
      id={id}
      className={shrink ? `${styles.collapse} ${styles.shrink}` : styles.collapse}
      inert={!open}
      aria-hidden={!open}
    >
      {children}
    </div>
  )
}
