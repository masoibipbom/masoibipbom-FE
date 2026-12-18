import type { ReactNode } from 'react'
import { MENU_REVEAL_MS } from './start-flow'
import styles from './MenuReveal.module.css'

type MenuRevealProps = {
  readonly active: boolean
  readonly children: ReactNode
}

export function MenuReveal({ active, children }: MenuRevealProps) {
  return (
    <div
      className={active ? styles.reveal : undefined}
      style={active ? { animationDuration: `${MENU_REVEAL_MS}ms` } : undefined}
    >
      {children}
    </div>
  )
}
