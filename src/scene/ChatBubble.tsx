import { Html } from '@react-three/drei'
import { type Camera, type Object3D, Vector3 } from 'three'
import { CHAT_TEXT } from '../chat/phrases'
import { BUBBLE_MS, clampBubbleX } from '../chat/quick-chat'
import type { ChatPhrase } from '../protocol/generated/ChatPhrase'
import { useRoom } from '../store/room-store'
import { useAvatarsCovered } from './avatar-cover'
import styles from './ChatBubble.module.css'

const HALF_BUBBLE_PX = 84
const projected = new Vector3()

function bubblePosition(
  object: Object3D,
  camera: Camera,
  size: { width: number; height: number },
): [number, number] {
  projected.setFromMatrixPosition(object.matrixWorld).project(camera)
  return [
    clampBubbleX(((projected.x + 1) / 2) * size.width, size.width, HALF_BUBBLE_PX),
    ((1 - projected.y) / 2) * size.height,
  ]
}

type ChatBubbleProps = {
  readonly playerId: string
  readonly height: number
}

export function ChatBubble({ playerId, height }: ChatBubbleProps) {
  const chat = useRoom((state) => state.chats[playerId])
  const covered = useAvatarsCovered()
  if (!chat || covered) {
    return null
  }
  return <Bubble key={chat.seq} phrase={chat.phrase} height={height} />
}

function Bubble({ phrase, height }: { phrase: ChatPhrase; height: number }) {
  return (
    <Html
      position={[0, height, 0]}
      pointerEvents="none"
      zIndexRange={[30, 20]}
      calculatePosition={bubblePosition}
    >
      <div className={styles.anchor}>
        <span className={styles.bubble} style={{ animationDuration: `${BUBBLE_MS}ms` }}>
          {CHAT_TEXT[phrase]}
        </span>
      </div>
    </Html>
  )
}
