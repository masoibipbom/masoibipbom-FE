import { Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, type DirectionalLight, Fog, type Group, type HemisphereLight } from 'three'
import { useRoom } from '../store/room-store'
import { isDaytime, stepDaylight } from './day-cycle'
import type { Palette } from './palette'

const NIGHT = { hemisphere: 1.2, sun: 0.6 }
const DAY = { hemisphere: 1.7, sun: 1.6 }
const FOG_NEAR = 16
const FOG_FAR = 40
const MAX_DELTA = 0.1

export function Daylight({ palette }: { palette: Palette }) {
  const day = useRoom((state) => isDaytime(state.view?.phase.kind))
  const hemisphere = useRef<HemisphereLight>(null)
  const sun = useRef<DirectionalLight>(null)
  const stars = useRef<Group>(null)
  const progress = useRef(day ? 1 : 0)

  const colors = useMemo(
    () => ({
      nightSky: new Color(palette.night),
      daySky: new Color(palette.dawn).lerp(new Color(palette.sunrise), 0.35),
      nightUpper: new Color(palette['night-mid']),
      dayUpper: new Color(palette.sunrise),
      nightGround: new Color(palette.night),
      dayGround: new Color(palette.wood),
      moon: new Color(palette.moonlight),
      sunlight: new Color(palette.sunrise),
    }),
    [palette],
  )

  const background = useMemo(() => new Color(palette.night), [palette])
  const fog = useMemo(() => new Fog(palette.night, FOG_NEAR, FOG_FAR), [palette])

  useFrame((_, delta) => {
    progress.current = stepDaylight(progress.current, day ? 1 : 0, Math.min(delta, MAX_DELTA))
    const t = progress.current
    background.lerpColors(colors.nightSky, colors.daySky, t)
    fog.color.copy(background)
    if (hemisphere.current) {
      hemisphere.current.color.lerpColors(colors.nightUpper, colors.dayUpper, t)
      hemisphere.current.groundColor.lerpColors(colors.nightGround, colors.dayGround, t)
      hemisphere.current.intensity = NIGHT.hemisphere + (DAY.hemisphere - NIGHT.hemisphere) * t
    }
    if (sun.current) {
      sun.current.color.lerpColors(colors.moon, colors.sunlight, t)
      sun.current.intensity = NIGHT.sun + (DAY.sun - NIGHT.sun) * t
    }
    if (stars.current) {
      stars.current.visible = t < 0.5
    }
  })

  return (
    <>
      <primitive attach="background" object={background} />
      <primitive attach="fog" object={fog} />
      <hemisphereLight
        ref={hemisphere}
        args={[palette['night-mid'], palette.night, NIGHT.hemisphere]}
      />
      <directionalLight
        ref={sun}
        position={[-6, 12, -4]}
        intensity={NIGHT.sun}
        color={palette.moonlight}
      />
      <group ref={stars}>
        <Stars radius={70} depth={25} count={1200} factor={3} fade speed={0.4} />
      </group>
    </>
  )
}
