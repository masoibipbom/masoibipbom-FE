import { useFaceUrl } from '../faces/face-store'
import { characterForSeat } from '../scene/characters'
import { usePortrait } from '../scene/portraits'
import styles from './Portrait.module.css'

type PortraitProps = {
  readonly seat: number
  readonly playerId?: string
  readonly size?: 'sm' | 'md'
  readonly dead?: boolean
}

export function Portrait({ seat, playerId, size = 'sm', dead = false }: PortraitProps) {
  const model = usePortrait(characterForSeat(seat))
  const face = useFaceUrl(playerId)
  const image = face ?? model
  const classes = [styles.portrait, styles[size], dead && styles.dead].filter(Boolean).join(' ')
  return (
    <span className={classes} aria-hidden="true" data-portrait data-face={face !== null}>
      {image !== null && <img src={image} alt="" draggable={false} />}
    </span>
  )
}
