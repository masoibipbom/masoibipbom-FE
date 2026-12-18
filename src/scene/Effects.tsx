import { useFrame } from '@react-three/fiber'
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useEffect, useMemo } from 'react'
import { GradeEffect } from './grade-effect'
import { useQualityProfile } from './graphics-quality'
import type { Palette } from './palette'
import { skyState } from './sky-state'

export const BLOOM_THRESHOLD = 1
const BLOOM_SMOOTHING = 0.25
const BLOOM_INTENSITY = 1.1
const BLOOM_RADIUS = 0.65
const VIGNETTE_OFFSET = 0.32
const VIGNETTE_DARKNESS = 0.55

export function Effects({ palette }: { palette: Palette }) {
  const grade = useMemo(() => new GradeEffect(palette), [palette])
  useEffect(() => () => grade.dispose(), [grade])
  const { bloom, smaa, multisampling } = useQualityProfile()
  useFrame(() => grade.followSky(skyState.nightness))
  return (
    <EffectComposer multisampling={multisampling}>
      {bloom && (
        <Bloom
          mipmapBlur
          luminanceThreshold={BLOOM_THRESHOLD}
          luminanceSmoothing={BLOOM_SMOOTHING}
          intensity={BLOOM_INTENSITY}
          radius={BLOOM_RADIUS}
        />
      )}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <primitive object={grade} />
      <Vignette offset={VIGNETTE_OFFSET} darkness={VIGNETTE_DARKNESS} />
      {smaa && <SMAA />}
    </EffectComposer>
  )
}
