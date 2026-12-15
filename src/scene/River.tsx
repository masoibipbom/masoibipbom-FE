import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferAttribute, Color, PlaneGeometry } from 'three'
import { RIVER_BANK, RIVER_HALF_LENGTH, RIVER_HALF_WIDTH, riverCenterZ } from './forest-layout'
import type { Palette } from './palette'

const SEGMENTS = 64
const ACROSS = 3
const WATER_Y = 0.05
const BANK_Y = 0.015
const RIPPLE = 0.035
const RIPPLE_SPEED = 1.4

function ribbon(halfWidth: number, y: number): PlaneGeometry {
  const geometry = new PlaneGeometry(RIVER_HALF_LENGTH * 2, halfWidth * 2, SEGMENTS, ACROSS)
  geometry.rotateX(-Math.PI / 2)
  const position = geometry.getAttribute('position')
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index)
    position.setZ(index, position.getZ(index) + riverCenterZ(x))
    position.setY(index, y)
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()
  return geometry
}

export function River({ palette }: { palette: Palette }) {
  const water = useMemo(() => ribbon(RIVER_HALF_WIDTH, WATER_Y), [])
  const bank = useMemo(() => ribbon(RIVER_HALF_WIDTH + RIVER_BANK, BANK_Y), [])
  const waterColor = useMemo(
    () => new Color(palette['night-mid']).lerp(new Color(palette.moonlight), 0.12),
    [palette],
  )
  const bankColor = useMemo(
    () => new Color(palette['moss-deep']).lerp(new Color(palette.wood), 0.5),
    [palette],
  )
  const elapsed = useRef(0)

  useEffect(
    () => () => {
      water.dispose()
      bank.dispose()
    },
    [water, bank],
  )

  useFrame((_, delta) => {
    elapsed.current += delta
    const time = elapsed.current * RIPPLE_SPEED
    const position = water.getAttribute('position')
    if (!(position instanceof BufferAttribute)) {
      return
    }
    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index)
      const z = position.getZ(index)
      position.setY(index, WATER_Y + RIPPLE * Math.sin(x * 0.9 + z * 2.3 + time))
    }
    position.needsUpdate = true
  })

  return (
    <group>
      <mesh geometry={bank} receiveShadow>
        <meshStandardMaterial color={bankColor} flatShading />
      </mesh>
      <mesh geometry={water} receiveShadow>
        <meshStandardMaterial color={waterColor} roughness={0.15} metalness={0.2} flatShading />
      </mesh>
    </group>
  )
}
