import type { CSSProperties } from 'react'
import styles from './GameTitle.module.css'

const GLINTS = [
  { left: 24, top: 43, size: 1.4, delay: 0 },
  { left: 62, top: 45, size: 1.1, delay: 1.9 },
  { left: 41, top: 56, size: 0.9, delay: 0.8 },
  { left: 82, top: 43, size: 1.3, delay: 2.7 },
  { left: 50, top: 8, size: 1.2, delay: 3.4 },
  { left: 66, top: 67, size: 0.8, delay: 1.3 },
  { left: 50, top: 86, size: 1, delay: 2.2 },
]

export function GameTitle({ className }: { readonly className?: string }) {
  return (
    <h1 className={[styles.title, className].filter(Boolean).join(' ')}>
      <img
        className={styles.art}
        src="/game-title.webp"
        alt="Ma Sói Bịp Bợm"
        width={900}
        height={1045}
      />
      {GLINTS.map((glint) => {
        const place: CSSProperties = {
          left: `${glint.left}%`,
          top: `${glint.top}%`,
          width: `${glint.size}rem`,
          animationDelay: `${glint.delay}s`,
        }
        return <span key={glint.delay} className={styles.glint} style={place} aria-hidden />
      })}
    </h1>
  )
}
