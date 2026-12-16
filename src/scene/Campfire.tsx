import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, type Group, type PointLight } from 'three'
import type { Palette } from './palette'
import { FIRE_SHADOW_FAR, FIRE_SHADOW_LAYER, FIRE_SHADOW_MAP } from './shadows'
import { skyState } from './sky-state'

const LOG_ANGLES = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]
const STONE_COUNT = 9
const LIGHT_INTENSITY = 30
export const DAY_FIRE_SHARE = 0.3
const FLAME_GLOW = 4
const CORE_GLOW = 6

export function Campfire({ palette }: { palette: Palette }) {
  const flames = useRef<Group>(null)
  const light = useRef<PointLight>(null)
  const elapsed = useRef(0)
  const flameColor = useMemo(
    () => new Color(palette.amber).multiplyScalar(FLAME_GLOW),
    [palette.amber],
  )
  const coreColor = useMemo(
    () => new Color(palette.sunrise).multiplyScalar(CORE_GLOW),
    [palette.sunrise],
  )

  useLayoutEffect(() => {
    light.current?.shadow.camera.layers.set(FIRE_SHADOW_LAYER)
  }, [])

  useFrame((_, delta) => {
    elapsed.current += delta
    const time = elapsed.current
    const flicker = 1 + Math.sin(time * 11) * 0.07 + Math.sin(time * 6.7 + 1.3) * 0.05
    if (flames.current) {
      flames.current.scale.set(1, flicker, 1)
    }
    if (light.current) {
      const share = DAY_FIRE_SHARE + (1 - DAY_FIRE_SHARE) * skyState.nightness
      light.current.intensity = LIGHT_INTENSITY * flicker * share
    }
  })

  return (
    <group>
      {LOG_ANGLES.map((angle) => (
        <mesh
          key={angle}
          position={[0, 0.12, 0]}
          rotation={[0, angle, Math.PI / 2 - 0.25]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.09, 0.11, 1.1, 6]} />
          <meshStandardMaterial color={palette.wood} flatShading />
        </mesh>
      ))}
      {Array.from({ length: STONE_COUNT }, (_, index) => {
        const angle = (index / STONE_COUNT) * Math.PI * 2
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.75, 0.08, Math.sin(angle) * 0.75]}
            castShadow
            receiveShadow
          >
            <dodecahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color={palette.stone} flatShading />
          </mesh>
        )
      })}
      <group ref={flames} position={[0, 0.15, 0]}>
        <mesh position={[0, 0.35, 0]}>
          <coneGeometry args={[0.32, 0.8, 7]} />
          <meshBasicMaterial color={flameColor} transparent opacity={0.9} toneMapped={false} />
        </mesh>
        <mesh position={[0.05, 0.3, 0.04]}>
          <coneGeometry args={[0.18, 0.55, 6]} />
          <meshBasicMaterial color={coreColor} toneMapped={false} />
        </mesh>
      </group>
      <pointLight
        ref={light}
        position={[0, 0.9, 0]}
        color={palette.amber}
        intensity={LIGHT_INTENSITY}
        distance={16}
        decay={1.6}
        castShadow
        shadow-mapSize={[FIRE_SHADOW_MAP, FIRE_SHADOW_MAP]}
        shadow-camera-near={0.2}
        shadow-camera-far={FIRE_SHADOW_FAR}
        shadow-bias={-0.002}
      />
    </group>
  )
}
