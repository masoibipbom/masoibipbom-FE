import { useEffect, useMemo } from 'react'
import { BoxGeometry, type BufferGeometry, Color, CylinderGeometry } from 'three'
import { BRIDGE, BRIDGE_HALF_WIDTH, BRIDGE_LENGTH, bridgeHeight } from './forest-layout'
import type { Palette } from './palette'
import { walkerGlow } from './walker-glow'
import { mergePainted, type PaintedPart } from './vertex-paint'

const DECK_WIDTH = BRIDGE_HALF_WIDTH * 2
const PLANKS = 17
const RAIL_PIECES = 8
const RAIL_X = DECK_WIDTH / 2 - 0.06
const RAIL_HEIGHT = 0.62

function bridgeGeometry(palette: Palette): BufferGeometry {
  const tone = (from: keyof Palette, to: keyof Palette, share: number) =>
    new Color(palette[from]).lerp(new Color(palette[to]), share)
  const beam = tone('wood', 'stone-dark', 0.4)
  const parts: PaintedPart[] = []
  const along = (index: number, pieces: number) => (index / pieces - 0.5) * BRIDGE_LENGTH

  for (let index = 0; index < PLANKS; index += 1) {
    const from = along(index, PLANKS)
    const to = along(index + 1, PLANKS)
    const tilt = Math.atan2(bridgeHeight(from) - bridgeHeight(to), to - from)
    parts.push({
      geometry: new BoxGeometry(DECK_WIDTH + ((index * 5) % 3) * 0.05, 0.07, (to - from) * 0.9)
        .rotateX(tilt)
        .translate(0, (bridgeHeight(from) + bridgeHeight(to)) / 2, (from + to) / 2),
      color: tone('wood', 'mist', 0.1 + ((index * 3) % 5) * 0.06),
    })
  }
  for (const side of [-1, 1]) {
    for (let index = 0; index < RAIL_PIECES; index += 1) {
      const from = along(index, RAIL_PIECES)
      const to = along(index + 1, RAIL_PIECES)
      const rise = bridgeHeight(to) - bridgeHeight(from)
      const length = Math.hypot(to - from, rise) + 0.05
      const tilt = -Math.atan2(rise, to - from)
      const middle = (bridgeHeight(from) + bridgeHeight(to)) / 2
      for (const [lift, width, height] of [
        [-0.12, 0.14, 0.2],
        [RAIL_HEIGHT * 0.5, 0.05, 0.06],
        [RAIL_HEIGHT, 0.1, 0.08],
      ] as const) {
        parts.push({
          geometry: new BoxGeometry(width, height, length)
            .rotateX(tilt)
            .translate(side * RAIL_X, middle + lift, (from + to) / 2),
          color: beam,
        })
      }
    }
    for (let index = 0; index <= RAIL_PIECES; index += 2) {
      const z = along(index, RAIL_PIECES) * 0.97
      const end = index === 0 || index === RAIL_PIECES
      const height = RAIL_HEIGHT + (end ? 0.3 : 0.12)
      parts.push({
        geometry: new CylinderGeometry(end ? 0.09 : 0.06, end ? 0.1 : 0.06, height, 6).translate(
          side * RAIL_X,
          bridgeHeight(z) + height / 2 - 0.06,
          z,
        ),
        color: tone('wood', 'stone-dark', 0.25),
      })
      if (end) {
        parts.push({
          geometry: new BoxGeometry(0.42, 0.26, 0.5).translate(side * (RAIL_X + 0.06), 0.1, z),
          color: tone('stone', 'mist', 0.2),
        })
      }
    }
  }
  return mergePainted(parts)
}

export function Bridge({ palette }: { palette: Palette }) {
  const geometry = useMemo(() => bridgeGeometry(palette), [palette])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh
      geometry={geometry}
      position={[BRIDGE.x, 0, BRIDGE.z]}
      rotation={[0, BRIDGE.facing, 0]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial vertexColors flatShading {...walkerGlow.hooks} />
    </mesh>
  )
}
