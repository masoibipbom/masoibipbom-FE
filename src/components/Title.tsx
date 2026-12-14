import type { ReactNode } from 'react'
import styles from './Title.module.css'

type TitleProps = {
  readonly children: ReactNode
  readonly className?: string
}

export function Title({ children, className }: TitleProps) {
  return (
    <h1 className={[styles.ornate, styles.title, className].filter(Boolean).join(' ')}>
      <Ornament />
      <span className={styles.text}>{children}</span>
      <Ornament mirrored />
    </h1>
  )
}

export function Heading({ children, className }: TitleProps) {
  return (
    <h2 className={[styles.ornate, styles.heading, className].filter(Boolean).join(' ')}>
      <Ornament />
      <span className={styles.text}>{children}</span>
      <Ornament mirrored />
    </h2>
  )
}

function Ornament({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <span
      className={mirrored ? `${styles.ornament} ${styles.mirrored}` : styles.ornament}
      aria-hidden
    />
  )
}
