import { Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  Color,
  type DirectionalLight,
  Fog,
  type HemisphereLight,
  type Points,
  Vector3,
} from 'three'
import { useStore } from 'zustand'
import { useFilmBeat } from '../film/film-store'
import { useRoom } from '../store/room-store'
import { cameraMode } from './camera-mode'
import { FOG_FAR, FOG_NEAR } from './camera-path'
import { type DayPeriod, cycleBlend, isDaytime, skyArc, stepDaylight } from './day-cycle'
import { useQualityProfile } from './graphics-quality'
import type { Palette } from './palette'
import { SUN_SHADOW_EXTENT } from './shadows'
import { type Look, dayLooks, emptyLook, mixLook, victoryLooks } from './sky-look'
import { nightShare, skyState } from './sky-state'
import { type VictoryMood, useVictoryMood } from './victory-mood'

const MAX_DELTA = 0.1
const NIGHT_LIGHT = new Vector3(-6, 12, -4)
const DAY_LIGHT = new Vector3(-15, 12, -5)
const ARC_DEPTH = -5
const STAR_COUNT = 1200
const STARS_FROM = 0.3
const STARS_FULL = 0.95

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

export function Daylight({ palette }: { palette: Palette }) {
  const phaseDay = useRoom((state) => isDaytime(state.view?.phase.kind))
  const filmNight = useFilmBeat()?.night
  const day = filmNight === undefined ? phaseDay : !filmNight
  const inLobby = useRoom((state) => state.view?.room.status === 'lobby')
  const loading = useStore(cameraMode, (state) => state.overview)
  const cycling = inLobby || loading
  const hemisphere = useRef<HemisphereLight>(null)
  const sun = useRef<DirectionalLight>(null)
  const { sunShadow, sunShadowMap } = useQualityProfile()
  const stars = useRef<Points>(null)
  const progress = useRef(day ? 1 : 0)
  const cycleWeight = useRef(cycling ? 1 : 0)
  const cycleClock = useRef<number | null>(null)

  const looks = useMemo(() => dayLooks(palette), [palette])
  const victories = useMemo(() => victoryLooks(palette), [palette])
  const mood = useVictoryMood()
  const lastMood = useRef<VictoryMood | null>(mood)
  const moodWeight = useRef(mood === null ? 0 : 1)
  const scratch = useMemo(
    () => ({
      phase: emptyLook(),
      cycle: emptyLook(),
      blend: emptyLook(),
      final: emptyLook(),
      arc: new Vector3(),
      place: new Vector3(),
    }),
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
    const usual = mixLook(scratch.blend, scratch.phase, scratch.cycle, cycleWeight.current)
    lastMood.current = mood ?? lastMood.current
    moodWeight.current = stepDaylight(moodWeight.current, mood === null ? 0 : 1, delta)
    const victory = lastMood.current === null ? usual : victories[lastMood.current]
    const final = mixLook(scratch.final, usual, victory, moodWeight.current)
    scratch.place.lerpVectors(DAY_LIGHT, NIGHT_LIGHT, victory.nightness)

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
        .lerp(scratch.place, moodWeight.current)
    }
    if (stars.current) {
      const shown = Math.round(STAR_COUNT * nightShare(final.nightness, STARS_FROM, STARS_FULL))
      stars.current.visible = shown > 0
      stars.current.geometry.setDrawRange(0, shown)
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
        key={sunShadowMap}
        ref={sun}
        position={NIGHT_LIGHT}
        intensity={looks.late_night.sunIntensity}
        color={palette.moonlight}
        castShadow={sunShadow}
        shadow-mapSize={[sunShadowMap, sunShadowMap]}
        shadow-camera-left={-SUN_SHADOW_EXTENT}
        shadow-camera-right={SUN_SHADOW_EXTENT}
        shadow-camera-top={SUN_SHADOW_EXTENT}
        shadow-camera-bottom={-SUN_SHADOW_EXTENT}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <Stars ref={stars} radius={70} depth={25} count={STAR_COUNT} factor={3} fade speed={0.4} />
    </>
  )
}
