import { Html } from '@react-three/drei'
import { useEffect } from 'react'
import { type Camera, type Object3D, Vector3 } from 'three'
import { CHAT_TEXT } from '../chat/phrases'
import { BUBBLE_MS, clampBubbleX } from '../chat/quick-chat'
import { type ChatMessage, roomStore, useRoom } from '../store/room-store'
import styles from './ChatBubble.module.css'

const HALF_BUBBLE_PX = 72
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
  if (!chat) {
    return null
  }
  return <Bubble key={chat.seq} playerId={playerId} chat={chat} height={height} />
}

function Bubble({ playerId, chat, height }: ChatBubbleProps & { readonly chat: ChatMessage }) {
  const { phrase, seq } = chat

  useEffect(() => {
    const timer = window.setTimeout(() => roomStore.getState().expireChat(playerId, seq), BUBBLE_MS)
    return () => window.clearTimeout(timer)
  }, [playerId, seq])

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
