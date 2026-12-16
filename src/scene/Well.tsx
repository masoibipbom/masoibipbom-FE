import { useEffect, useMemo } from 'react'
import { BoxGeometry, type BufferGeometry, Color, CylinderGeometry } from 'three'
import type { Palette } from './palette'
import { surfaceDetail } from './surface-detail'
import { joinHooks } from './torch-glow'
import { walkerGlow } from './walker-glow'
import { type PaintedPart, mergePainted } from './vertex-paint'

const ROOF_DETAIL = joinHooks(
  surfaceDetail('roof-attribute', { roof: 1.1, leaf: 1 }),
  walkerGlow.hooks,
)
const RING_STONES = 10
const RING_ROWS = 3
const RING_RADIUS = 0.62
const ROW_HEIGHT = 0.22

function wellGeometry(palette: Palette): BufferGeometry {
  const tone = (from: keyof Palette, to: keyof Palette, share: number) =>
    new Color(palette[from]).lerp(new Color(palette[to]), share)
  const parts: PaintedPart[] = []
  for (let row = 0; row < RING_ROWS; row += 1) {
    for (let index = 0; index < RING_STONES; index += 1) {
      const angle = ((index + (row % 2) / 2) / RING_STONES) * Math.PI * 2
      parts.push({
        geometry: new BoxGeometry(0.37, ROW_HEIGHT - 0.02, 0.2)
          .translate(0, (row + 0.5) * ROW_HEIGHT, RING_RADIUS)
          .rotateY(angle),
        color: tone('stone-dark', 'stone', 0.5 + ((index * 7 + row * 3) % 5) * 0.12),
      })
    }
  }
  const beam = tone('stone-dark', 'wood', 0.6)
  const roof = tone('wood', 'moss', 0.4)
  parts.push({
    geometry: new CylinderGeometry(0.55, 0.55, 0.04, 12).translate(0, 0.4, 0),
    color: tone('night', 'night-mid', 0.5),
  })
  for (const side of [-1, 1]) {
    parts.push({
      geometry: new BoxGeometry(0.1, 1.5, 0.1).translate(side * 0.62, 1.2, 0),
      color: beam,
    })
    parts.push({
      geometry: new BoxGeometry(1.75, 0.07, 0.72)
        .translate(0, 0, side * 0.33)
        .rotateX(side * 0.75)
        .translate(0, 2.13, 0),
      color: roof,
      roof: true,
    })
  }
  parts.push({
    geometry: new CylinderGeometry(0.06, 0.06, 1.24, 6).rotateZ(Math.PI / 2).translate(0, 1.6, 0),
    color: beam,
  })
  parts.push({
    geometry: new CylinderGeometry(0.015, 0.015, 0.5, 4).translate(0, 1.33, 0),
    color: tone('wood', 'mist', 0.4),
  })
  parts.push({
    geometry: new CylinderGeometry(0.13, 0.1, 0.2, 8).translate(0, 1, 0),
    color: tone('wood', 'stone', 0.3),
  })
  return mergePainted(parts)
}

type WellProps = {
  readonly palette: Palette
  readonly position: [number, number, number]
  readonly rotation: number
  readonly scale: number
}

export function Well({ palette, position, rotation, scale }: WellProps) {
  const geometry = useMemo(() => wellGeometry(palette), [palette])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial vertexColors flatShading {...ROOF_DETAIL} />
    </mesh>
  )
}
