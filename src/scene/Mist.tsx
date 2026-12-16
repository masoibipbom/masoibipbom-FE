import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Color, Fog, MeshBasicMaterial, RingGeometry } from 'three'
import type { Palette } from './palette'
import { skyState } from './sky-state'
import { noiseTexture } from './soft-noise'
import { blow, WIND_X, WIND_Z, windClock } from './wind'

const INNER_RADIUS = 4.5
const OUTER_RADIUS = 30
const HEIGHT = 0.5
const MIST_ORDER = 2
const DAY_OPACITY = 0.45
const NIGHT_OPACITY = 0.5
const LIFT = 0.22

const MIST_ALPHA = `
#include <color_fragment>
{
  float far = length(vMist);
  vec2 drift = vec2(${WIND_X.toFixed(2)}, ${WIND_Z.toFixed(2)}) * uWind;
  float banks = texture2D(uNoise, (vMist - drift * 0.35) / 34.0).r;
  float wisps = texture2D(uNoise, (vMist * vec2(1.0, 1.8) - drift * 0.6) / 15.0 + 0.37).r;
  float body = smoothstep(0.42, 0.85, banks * 0.6 + wisps * 0.4);
  diffuseColor.a *= body * smoothstep(5.0, 10.5, far)
    * (1.0 - smoothstep(${(OUTER_RADIUS - 9).toFixed(1)}, ${(OUTER_RADIUS - 0.5).toFixed(1)}, far));
}
`

function createMist() {
  const geometry = new RingGeometry(INNER_RADIUS, OUTER_RADIUS, 48, 1).rotateX(-Math.PI / 2)
  const material = new MeshBasicMaterial({ transparent: true, depthWrite: false })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uWind: windClock, uNoise: { value: noiseTexture() } })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vMist;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMist = position.xz;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vMist;\nuniform float uWind;\nuniform sampler2D uNoise;',
      )
      .replace('#include <color_fragment>', MIST_ALPHA)
  }
  material.customProgramCacheKey = () => 'ground-mist'
  return { geometry, material }
}

function tone(material: MeshBasicMaterial, fog: unknown, pale: Color, nightness: number): void {
  if (fog instanceof Fog) {
    material.color.copy(fog.color).lerp(pale, LIFT)
  }
  material.opacity = DAY_OPACITY + (NIGHT_OPACITY - DAY_OPACITY) * nightness
}

export function Mist({ palette }: { palette: Palette }) {
  const { geometry, material } = useMemo(() => createMist(), [])
  const pale = useMemo(() => new Color(palette.moonlight), [palette])

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  useFrame(({ scene }, delta) => {
    blow(delta)
    tone(material, scene.fog, pale, skyState.nightness)
  })

  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[0, HEIGHT, 0]}
      renderOrder={MIST_ORDER}
    />
  )
}
