import { Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, type DirectionalLight, Fog, type Group, type HemisphereLight, Vector3 } from 'three'
import { useStore } from 'zustand'
import { useFilmBeat } from '../film/film-store'
import { useRoom } from '../store/room-store'
import { cameraMode } from './camera-mode'
import { FOG_FAR, FOG_NEAR } from './camera-path'
import { type DayPeriod, cycleBlend, isDaytime, skyArc, stepDaylight } from './day-cycle'
import type { Palette } from './palette'
import { SUN_SHADOW_EXTENT, SUN_SHADOW_MAP } from './shadows'
import { skyState } from './sky-state'

const MAX_DELTA = 0.1
const NIGHT_LIGHT = new Vector3(-6, 12, -4)
const DAY_LIGHT = new Vector3(-15, 12, -5)
const ARC_DEPTH = -5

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

function passDay(
  out: Look,
  place: Vector3,
  looks: Record<DayPeriod, Look>,
  elapsedSecs: number,
): void {
  const { from, to, t } = cycleBlend(elapsedSecs)
  const { x, y, strength } = skyArc(elapsedSecs)
  mixLook(out, looks[from], looks[to], t)
  out.sunIntensity *= strength
  place.set(x, y, ARC_DEPTH)
}

function buildLooks(palette: Palette): Record<DayPeriod, Look> {
  const c = (key: keyof Palette) => new Color(palette[key])
  return {
    morning: look(
      c('mist').lerp(c('sunrise'), 0.5),
      c('moonlight').lerp(c('sunrise'), 0.15),
      c('wood').lerp(c('night-mid'), 0.25),
      c('sunrise').lerp(c('moonlight'), 0.25),
      1.8,
      5.4,
      0,
    ),
    afternoon: look(
      c('mist').lerp(c('sunrise'), 0.65).lerp(c('amber'), 0.12),
      c('moonlight').lerp(c('sunrise'), 0.35),
      c('wood').lerp(c('night-mid'), 0.25),
      c('sunrise').lerp(c('amber'), 0.25),
      1.5,
      5.4,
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
    late_night: look(
      c('night').lerp(c('night-mid'), 0.35).lerp(c('mist'), 0.04),
      c('night-mid').lerp(c('moonlight'), 0.35),
      c('night').lerp(c('night-mid'), 0.3),
      c('moonlight'),
      1.5,
      1.4,
      1,
    ),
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
    () => ({ phase: emptyLook(), cycle: emptyLook(), final: emptyLook(), arc: new Vector3() }),
    [],
  )
  const background = useMemo(() => new Color(palette.night), [palette])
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
    passDay(scratch.cycle, scratch.arc, looks, cycleClock.current ?? 0)
    const final = mixLook(scratch.final, scratch.phase, scratch.cycle, cycleWeight.current)

    background.copy(final.sky)
    fog.color.copy(background)
    if (hemisphere.current) {
      hemisphere.current.color.copy(final.upper)
      hemisphere.current.groundColor.copy(final.ground)
      hemisphere.current.intensity = final.hemisphere
    }
    if (sun.current) {
      sun.current.color.copy(final.sun)
      sun.current.intensity = final.sunIntensity
      sun.current.position
        .lerpVectors(NIGHT_LIGHT, DAY_LIGHT, progress.current)
        .lerp(scratch.arc, cycleWeight.current)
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
        position={NIGHT_LIGHT}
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
