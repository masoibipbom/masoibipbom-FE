import { type Viewer, nameColor } from '../../../game/name-color'

type KnownNameProps = {
  readonly you: Viewer
  readonly playerId: string
  readonly name: string
}

export function KnownName({ you, playerId, name }: KnownNameProps) {
  const color = nameColor(you, playerId)
  if (color === undefined) {
    return <>{name}</>
  }
  return (
    <span style={{ color }} data-known-name>
      {name}
    </span>
  )
}
