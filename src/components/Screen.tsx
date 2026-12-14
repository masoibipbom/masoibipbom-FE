import type { ReactNode } from 'react'
import styles from './Screen.module.css'

type ScreenProps = {
  readonly children: ReactNode
  readonly align?: 'center' | 'stretch'
}

export function Screen({ children, align = 'center' }: ScreenProps) {
  return <main className={`${styles.screen} ${styles[align]}`}>{children}</main>
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={[styles.panel, className].filter(Boolean).join(' ')}>{children}</section>
  )
}
