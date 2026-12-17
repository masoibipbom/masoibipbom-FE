import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { PointLight } from 'three'
import { createFireEffects } from './fire-effects'
import { useQualityProfile } from './graphics-quality'
import type { Palette } from './palette'
import { FIRE_SHADOW_FAR, FIRE_SHADOW_LAYER, FIRE_SHADOW_MAP } from './shadows'
import { fireShare } from './fire-share'
import { skyState } from './sky-state'

const LOG_ANGLES = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]
const STONE_COUNT = 9
const LIGHT_INTENSITY = 30

export function Campfire({ palette }: { palette: Palette }) {
  const light = useRef<PointLight>(null)
  const elapsed = useRef(0)
  const effects = useMemo(() => createFireEffects(palette), [palette])
  const { fireShadow } = useQualityProfile()

  useEffect(() => () => effects.dispose(), [effects])

  useLayoutEffect(() => {
    light.current?.shadow.camera.layers.set(FIRE_SHADOW_LAYER)
  }, [])

  useFrame(({ camera, gl }, delta) => {
    elapsed.current += delta
    const time = elapsed.current
    const share = fireShare(skyState.nightness)
    const flicker = 1 + Math.sin(time * 11) * 0.07 + Math.sin(time * 6.7 + 1.3) * 0.05
    effects.burn({
      time,
      share,
      nightness: skyState.nightness,
      pixelsPerUnit: (gl.domElement.height / 2) * (camera.projectionMatrix.elements[5] ?? 1),
    })
    if (light.current) {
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
      <primitive object={effects.root} />
      <pointLight
        ref={light}
        position={[0, 0.9, 0]}
        color={palette.amber}
        intensity={LIGHT_INTENSITY}
        distance={16}
        decay={1.6}
        castShadow={fireShadow}
        shadow-mapSize={[FIRE_SHADOW_MAP, FIRE_SHADOW_MAP]}
        shadow-camera-near={0.2}
        shadow-camera-far={FIRE_SHADOW_FAR}
        shadow-bias={-0.002}
      />
    </group>
  )
}
