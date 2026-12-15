import { useState } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/Field'
import type { PlayerView } from '../../protocol/generated/PlayerView'
import { useCommand } from './room-commands'
import styles from './PlayerList.module.css'

type PlayerListProps = {
  readonly players: readonly PlayerView[]
  readonly youId: string
  readonly youAreHost: boolean
}

export function PlayerList({ players, youId, youAreHost }: PlayerListProps) {
  const ordered = [...players].sort((a, b) => a.seat - b.seat)
  return (
    <ul className={styles.list}>
      {ordered.map((player) => (
        <PlayerRow
          key={player.id}
          player={player}
          isYou={player.id === youId}
          canManage={youAreHost && player.id !== youId}
        />
      ))}
    </ul>
  )
}

type Confirm = 'none' | 'kick' | 'host'

function PlayerRow({
  player,
  isYou,
  canManage,
}: {
  player: PlayerView
  isYou: boolean
  canManage: boolean
}) {
  const [confirm, setConfirm] = useState<Confirm>('none')
  const { send, pending, error } = useCommand()

  async function run() {
    const ok = await send(
      confirm === 'kick'
        ? { type: 'kick', data: { player_id: player.id } }
        : { type: 'transfer_host', data: { player_id: player.id } },
    )
    if (ok) {
      setConfirm('none')
    }
  }

  return (
    <li className={styles.row}>
      <div className={styles.main}>
        <span
          className={player.connected ? styles.online : styles.offline}
          aria-label={player.connected ? 'Đang kết nối' : 'Mất kết nối'}
        />
        <span className={styles.seat}>{player.seat + 1}</span>
        <span className={isYou ? `${styles.name} ${styles.you}` : styles.name}>
          {player.nickname}
        </span>
        {isYou && <span className={styles.tag}>Bạn</span>}
        {player.is_host && <span className={styles.hostTag}>Chủ phòng</span>}
        {player.is_spectator && <span className={styles.tag}>Đứng ngoài</span>}
        {canManage && confirm === 'none' && (
          <span className={styles.manage}>
            <Button
              variant="ghost"
              onClick={() => setConfirm('host')}
              disabled={!player.connected}
              title={player.connected ? undefined : 'Chỉ nhượng được cho người đang kết nối'}
            >
              Nhượng
            </Button>
            <Button variant="ghost" onClick={() => setConfirm('kick')}>
              Mời ra
            </Button>
          </span>
        )}
      </div>
      {confirm !== 'none' && (
        <div className={styles.confirm}>
          <span>
            {confirm === 'kick'
              ? `Mời ${player.nickname} ra khỏi phòng?`
              : `Nhượng chủ phòng cho ${player.nickname}?`}
          </span>
          <span className={styles.manage}>
            <Button variant="ghost" onClick={() => setConfirm('none')} disabled={pending}>
              Thôi
            </Button>
            <Button
              variant={confirm === 'kick' ? 'danger' : 'primary'}
              size="sm"
              onClick={run}
              busy={pending}
            >
              Đồng ý
            </Button>
          </span>
        </div>
      )}
      <ErrorText>{error}</ErrorText>
    </li>
  )
}
