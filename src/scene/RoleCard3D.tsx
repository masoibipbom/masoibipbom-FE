import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import { documentPalette, type Palette } from './palette'
import { cardLift, cardRotation, flipProgress } from './role-card'
import {
  CARD_TEXTURE_HEIGHT,
  CARD_TEXTURE_WIDTH,
  createCardTexture,
  loadCardFont,
  paintCardBack,
  paintCardFront,
} from './role-card-texture'
import styles from './RoleCard3D.module.css'

const CARD_HEIGHT = 3
const CARD_WIDTH = (CARD_HEIGHT * CARD_TEXTURE_WIDTH) / CARD_TEXTURE_HEIGHT
const CARD_DEPTH = 0.05
const MAX_DELTA = 0.1
const MAX_PIXEL_RATIO = 2
const EDGES = [0, 1, 2, 3] as const

type CardProps = {
  readonly title: string
  readonly revealed: boolean
  readonly palette: Palette
  readonly onFlip: () => void
}

function Card({ title, revealed, palette, onFlip }: CardProps) {
  const group = useRef<Group>(null)
  const progress = useRef(revealed ? 1 : 0)
  const invalidate = useThree((state) => state.invalidate)
  const back = useMemo(() => createCardTexture(), [])
  const front = useMemo(() => createCardTexture(), [])

  useEffect(() => {
    paintCardBack(back, palette)
    invalidate()
  }, [back, palette, invalidate])

  useEffect(() => {
    let active = true
    paintCardFront(front, palette, title)
    invalidate()
    void loadCardFont(title).then(() => {
      if (active) {
        paintCardFront(front, palette, title)
        invalidate()
      }
    })
    return () => {
      active = false
    }
  }, [front, palette, title, invalidate])

  useEffect(
    () => () => {
      back.dispose()
      front.dispose()
    },
    [back, front],
  )

  useEffect(() => {
    invalidate()
  }, [revealed, invalidate])

  useFrame((state, delta) => {
    const target = revealed ? 1 : 0
    progress.current = flipProgress(progress.current, target, Math.min(delta, MAX_DELTA))
    const card = group.current
    if (card) {
      card.rotation.y = cardRotation(progress.current)
      card.position.z = cardLift(progress.current)
    }
    if (progress.current !== target) {
      state.invalidate()
    }
  })

  return (
    <group ref={group} onClick={onFlip}>
      <mesh>
        <boxGeometry args={[CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH]} />
        {EDGES.map((index) => (
          <meshBasicMaterial
            key={index}
            attach={`material-${index}`}
            color={palette['stone-dark']}
            toneMapped={false}
          />
        ))}
        <meshBasicMaterial attach="material-4" map={back} toneMapped={false} />
        <meshBasicMaterial attach="material-5" map={front} toneMapped={false} />
      </mesh>
    </group>
  )
}

type RoleCard3DProps = {
  readonly title: string
  readonly revealed: boolean
  readonly onFlip: () => void
}

export function RoleCard3D({ title, revealed, onFlip }: RoleCard3DProps) {
  const [palette] = useState(documentPalette)
  return (
    <div className={styles.stage} aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, MAX_PIXEL_RATIO]}
        camera={{ fov: 32, near: 0.1, far: 20, position: [0, 0, 6] }}
      >
        <Card title={title} revealed={revealed} palette={palette} onFlip={onFlip} />
      </Canvas>
    </div>
  )
}
