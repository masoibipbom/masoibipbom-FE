import { characterForSeat } from '../scene/characters'
import { usePortrait } from '../scene/portraits'
import styles from './Portrait.module.css'

type PortraitProps = {
  readonly seat: number
  readonly size?: 'sm' | 'md'
  readonly dead?: boolean
}

export function Portrait({ seat, size = 'sm', dead = false }: PortraitProps) {
  const image = usePortrait(characterForSeat(seat))
  const classes = [styles.portrait, styles[size], dead && styles.dead].filter(Boolean).join(' ')
  return (
    <span className={classes} aria-hidden="true" data-portrait>
      {image !== null && <img src={image} alt="" draggable={false} />}
    </span>
  )
}
