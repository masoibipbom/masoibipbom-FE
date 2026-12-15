import { Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, type DirectionalLight, Fog, type Group, type HemisphereLight } from 'three'
import { useStore } from 'zustand'
import { useFilmBeat } from '../film/film-store'
import { useRoom } from '../store/room-store'
import { cameraMode } from './camera-mode'
import { FOG_FAR, FOG_NEAR } from './camera-path'
import { type DayPeriod, cycleBlend, isDaytime, stepDaylight } from './day-cycle'
import type { Palette } from './palette'
import { SUN_SHADOW_EXTENT, SUN_SHADOW_MAP } from './shadows'
import { skyState } from './sky-state'

const MAX_DELTA = 0.1

type Look = {
  readonly sky: Color
  readonly upper: Color
  readonly ground: Color
  readonly sun: Color
  hemisphere: number
  sunIntensity: number
  nightness: number
}

function look(
  sky: Color,
  upper: Color,
  ground: Color,
  sun: Color,
  hemisphere: number,
  sunIntensity: number,
  nightness: number,
): Look {
  return { sky, upper, ground, sun, hemisphere, sunIntensity, nightness }
}

function emptyLook(): Look {
  return look(new Color(), new Color(), new Color(), new Color(), 0, 0, 0)
}

function mixLook(out: Look, a: Look, b: Look, t: number): Look {
  out.sky.lerpColors(a.sky, b.sky, t)
  out.upper.lerpColors(a.upper, b.upper, t)
  out.ground.lerpColors(a.ground, b.ground, t)
  out.sun.lerpColors(a.sun, b.sun, t)
  out.hemisphere = a.hemisphere + (b.hemisphere - a.hemisphere) * t
  out.sunIntensity = a.sunIntensity + (b.sunIntensity - a.sunIntensity) * t
  out.nightness = a.nightness + (b.nightness - a.nightness) * t
  return out
}

function buildLooks(palette: Palette): Record<DayPeriod, Look> {
  const c = (key: keyof Palette) => new Color(palette[key])
  return {
    morning: look(
      c('daylight').lerp(c('moonlight'), 0.25),
      c('daylight').lerp(c('moonlight'), 0.35),
      c('wood').lerp(c('moss'), 0.3),
      c('daylight').lerp(c('moonlight'), 0.35),
      2,
      1.8,
      0,
    ),
    afternoon: look(
      c('daylight'),
      c('daylight').lerp(c('moonlight'), 0.15),
      c('wood').lerp(c('moss'), 0.3),
      c('daylight').lerp(c('moonlight'), 0.2),
      2.3,
      2.1,
      0,
    ),
    evening: look(
      c('night-mid').lerp(c('amber'), 0.35),
      c('amber'),
      c('night').lerp(c('wood'), 0.4),
      c('amber'),
      1.35,
      0.9,
      0.6,
    ),
    late_night: look(c('night'), c('night-mid'), c('night'), c('moonlight'), 1.2, 0.6, 1),
  }
}

export function Daylight({ palette }: { palette: Palette }) {
  const phaseDay = useRoom((state) => isDaytime(state.view?.phase.kind))
  const filmNight = useFilmBeat()?.night
  const day = filmNight === undefined ? phaseDay : !filmNight
  const inLobby = useRoom((state) => state.view?.room.status === 'lobby')
  const loading = useStore(cameraMode, (state) => state.overview)
  const cycling = inLobby || loading
  const hemisphere = useRef<HemisphereLight>(null)
  const sun = useRef<DirectionalLight>(null)
  const stars = useRef<Group>(null)
  const progress = useRef(day ? 1 : 0)
  const cycleWeight = useRef(cycling ? 1 : 0)
  const cycleClock = useRef<number | null>(null)

  const looks = useMemo(() => buildLooks(palette), [palette])
  const scratch = useMemo(
    () => ({ phase: emptyLook(), cycle: emptyLook(), final: emptyLook() }),
    [],
  )
  const background = useMemo(() => new Color(palette.night), [palette])
  const nightFog = useMemo(() => new Color(), [])
  const fog = useMemo(() => new Fog(palette.night, FOG_NEAR, FOG_FAR), [palette])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, MAX_DELTA)
    progress.current = stepDaylight(progress.current, day ? 1 : 0, delta)
    cycleWeight.current = stepDaylight(cycleWeight.current, cycling ? 1 : 0, delta)
    if (cycling) {
      cycleClock.current = (cycleClock.current ?? 0) + delta
    } else if (cycleWeight.current === 0) {
      cycleClock.current = null
    }

    mixLook(scratch.phase, looks.late_night, looks.afternoon, progress.current)
    const blend = cycleBlend(cycleClock.current ?? 0)
    mixLook(scratch.cycle, looks[blend.from], looks[blend.to], blend.t)
    const final = mixLook(scratch.final, scratch.phase, scratch.cycle, cycleWeight.current)

    background.copy(final.sky)
    nightFog.copy(background).convertSRGBToLinear()
    fog.color.copy(background).lerp(nightFog, final.nightness)
    if (hemisphere.current) {
      hemisphere.current.color.copy(final.upper)
      hemisphere.current.groundColor.copy(final.ground)
      hemisphere.current.intensity = final.hemisphere
    }
    if (sun.current) {
      sun.current.color.copy(final.sun)
      sun.current.intensity = final.sunIntensity
    }
    if (stars.current) {
      stars.current.visible = final.nightness > 0.5
    }
    skyState.nightness = final.nightness
  })

  return (
    <>
      <primitive attach="background" object={background} />
      <primitive attach="fog" object={fog} />
      <hemisphereLight
        ref={hemisphere}
        args={[palette['night-mid'], palette.night, looks.late_night.hemisphere]}
      />
      <directionalLight
        ref={sun}
        position={[-6, 12, -4]}
        intensity={looks.late_night.sunIntensity}
        color={palette.moonlight}
        castShadow
        shadow-mapSize={[SUN_SHADOW_MAP, SUN_SHADOW_MAP]}
        shadow-camera-left={-SUN_SHADOW_EXTENT}
        shadow-camera-right={SUN_SHADOW_EXTENT}
        shadow-camera-top={SUN_SHADOW_EXTENT}
        shadow-camera-bottom={-SUN_SHADOW_EXTENT}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <group ref={stars}>
        <Stars radius={70} depth={25} count={1200} factor={3} fade speed={0.4} />
      </group>
    </>
  )
}
