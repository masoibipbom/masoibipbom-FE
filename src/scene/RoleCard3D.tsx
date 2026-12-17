import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import type { RoleView } from '../protocol/generated/RoleView'
import { useQualityProfile } from './graphics-quality'
import { documentPalette, type Palette } from './palette'
import {
  CAMERA_DISTANCE,
  CAMERA_FOV,
  CARD_HEIGHT,
  TITLE_DELAY_SECS,
  TITLE_HEIGHT,
  cardArtUrl,
  cardLift,
  cardRotation,
  flipProgress,
  titleLayout,
  titleScale,
} from './role-card'
import {
  CARD_TEXTURE_HEIGHT,
  CARD_TEXTURE_WIDTH,
  createCardTexture,
  loadCardArt,
  paintCardBack,
  paintCardFront,
} from './role-card-texture'
import styles from './RoleCard3D.module.css'

const CARD_WIDTH = (CARD_HEIGHT * CARD_TEXTURE_WIDTH) / CARD_TEXTURE_HEIGHT
const CARD_DEPTH = 0.05
const MAX_DELTA = 0.1
const CANVAS_RESIZE = { scroll: true, debounce: { scroll: 50, resize: 0 }, offsetSize: true }
const EDGES = [0, 1, 2, 3] as const
const TITLE_LAYOUT = titleLayout()

type CardProps = {
  readonly role: RoleView
  readonly revealed: boolean
  readonly palette: Palette
  readonly onFlip: (() => void) | undefined
}

function useCardArt(url: string): HTMLImageElement | null {
  const [art, setArt] = useState<{ url: string; image: HTMLImageElement | null } | null>(null)
  useEffect(() => {
    let active = true
    void loadCardArt(url).then((image) => {
      if (active) {
        setArt({ url, image })
      }
    })
    return () => {
      active = false
    }
  }, [url])
  return art?.url === url ? art.image : null
}

function Card({ role, revealed, palette, onFlip }: CardProps) {
  const group = useRef<Group>(null)
  const progress = useRef(revealed ? 1 : 0)
  const invalidate = useThree((state) => state.invalidate)
  const back = useMemo(() => createCardTexture(), [])
  const front = useMemo(() => createCardTexture(), [])
  const backArt = useCardArt(cardArtUrl('back'))
  const frontArt = useCardArt(cardArtUrl(role))

  useEffect(() => {
    paintCardBack(back, palette, backArt)
    invalidate()
  }, [back, palette, backArt, invalidate])

  useEffect(() => {
    paintCardFront(front, palette, frontArt)
    invalidate()
  }, [front, palette, frontArt, invalidate])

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

export type RoleCard3DProps = {
  readonly role: RoleView
  readonly title: string
  readonly revealed: boolean
  readonly onFlip?: () => void
}

export function RoleCard3D({ role, title, revealed, onFlip }: RoleCard3DProps) {
  const [palette] = useState(documentPalette)
  const { maxPixelRatio } = useQualityProfile()
  return (
    <div
      className={onFlip ? `${styles.stage} ${styles.interactive}` : styles.stage}
      aria-hidden="true"
    >
      <Canvas
        frameloop="demand"
        dpr={[1, maxPixelRatio]}
        resize={CANVAS_RESIZE}
        camera={{ fov: CAMERA_FOV, near: 0.1, far: 20, position: [0, 0, CAMERA_DISTANCE] }}
      >
        <Card role={role} revealed={revealed} palette={palette} onFlip={onFlip} />
      </Canvas>
      <span
        className={styles.title}
        data-revealed={revealed}
        style={{
          bottom: `${TITLE_LAYOUT.bottomShare * 100}%`,
          fontSize: `calc(var(--card-stage-height) * ${TITLE_LAYOUT.cardShare * TITLE_HEIGHT * titleScale(title)})`,
          transitionDelay: revealed ? `${TITLE_DELAY_SECS}s` : '0s',
        }}
      >
        {title}
      </span>
    </div>
  )
}
