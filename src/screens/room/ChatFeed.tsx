import { useEffect } from 'react'
import { CHAT_TEXT } from '../../chat/phrases'
import { BUBBLE_MS, type ChatLine, latestChats } from '../../chat/quick-chat'
import { playerDirectory } from '../../game/players'
import type { PlayerView } from '../../protocol/generated/PlayerView'
import { setAvatarsCovered } from '../../scene/avatar-cover'
import { useRoom } from '../../store/room-store'
import styles from './ChatFeed.module.css'

const VISIBLE_LINES = 2

export function ChatFeed({ players }: { players: readonly PlayerView[] }) {
  const chats = useRoom((state) => state.chats)
  const directory = playerDirectory(players)

  useEffect(() => {
    setAvatarsCovered(true)
    return () => setAvatarsCovered(false)
  }, [])

  return (
    <div className={styles.feed} role="log" aria-label="Chat của phòng">
      {latestChats(chats, VISIBLE_LINES).map((line) => (
        <FeedLine key={line.seq} line={line} name={directory.name(line.playerId)} />
      ))}
    </div>
  )
}

function FeedLine({ line, name }: { line: ChatLine; name: string }) {
  return (
    <span className={styles.line} style={{ animationDuration: `${BUBBLE_MS}ms` }}>
      <span className={styles.name}>{name}:</span> {CHAT_TEXT[line.phrase]}
    </span>
  )
}
