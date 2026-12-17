import { Html } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import { type Camera, type Object3D, Vector3 } from 'three'
import { CHAT_TEXT } from '../chat/phrases'
import { BUBBLE_MS, clampBubbleX } from '../chat/quick-chat'
import { useFilm, useFilmBeat } from '../film/film-store'
import type { ChatPhrase } from '../protocol/generated/ChatPhrase'
import { useRoom } from '../store/room-store'
import { useAvatarsCovered } from './avatar-cover'
import { trackBubble } from './chat-bubbles'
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
  readonly speaker: string
  readonly height: number
}

export function ChatBubble({ playerId, speaker, height }: ChatBubbleProps) {
  const chat = useRoom((state) => state.chats[playerId])
  const covered = useAvatarsCovered()
  const beat = useFilmBeat()
  const beatIndex = useFilm((state) => state.index)
  if (beat !== null) {
    return beat.chat?.playerId === playerId ? (
      <Bubble
        key={`film-${beatIndex}`}
        phrase={beat.chat.phrase}
        speaker={speaker}
        height={height}
        ms={beat.ms}
      />
    ) : null
  }
  if (!chat || covered) {
    return null
  }
  return (
    <Bubble key={chat.seq} phrase={chat.phrase} speaker={speaker} height={height} ms={BUBBLE_MS} />
  )
}

type BubbleProps = {
  readonly phrase: ChatPhrase
  readonly speaker: string
  readonly height: number
  readonly ms: number
}

function Bubble({ phrase, speaker, height, ms }: BubbleProps) {
  const holder = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!holder.current || !bubble.current) {
      return undefined
    }
    return trackBubble(holder.current, bubble.current)
  }, [])

  return (
    <Html
      position={[0, height, 0]}
      pointerEvents="none"
      zIndexRange={[30, 20]}
      calculatePosition={bubblePosition}
    >
      <div ref={holder} className={styles.anchor}>
        <span ref={bubble} className={styles.bubble} style={{ animationDuration: `${ms}ms` }}>
          <span className={styles.speaker}>{speaker}</span>
          {CHAT_TEXT[phrase]}
        </span>
      </div>
    </Html>
  )
}
