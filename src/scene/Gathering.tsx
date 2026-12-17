import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Fog, PerspectiveCamera } from 'three'
import type { PlayerView } from '../protocol/generated/PlayerView'
import type { FilmBeat } from '../film/build-film'
import { useFilm, useFilmBeat } from '../film/film-store'
import { roleName } from '../game/labels'
import { nameColor } from '../game/name-color'
import { bySeat } from '../game/players'
import type { FilmPlayer } from '../protocol/generated/FilmPlayer'
import { useRoom } from '../store/room-store'
import { Avatar, type AvatarPose } from './Avatar'
import { characterForSeat } from './characters'
import { cameraMode } from './camera-mode'
import { cameraSpin, coast, driftSpeed } from './camera-spin'
import { cameraZoom } from './camera-zoom'
import {
  FLY_SECS,
  GATHERING_ELEVATION,
  GATHERING_LOOK_LIFT,
  OVERVIEW_ELEVATION,
  OVERVIEW_HALF_WIDTH,
  blendPose,
  fogRange,
  isZoomedOut,
  orbitStep,
  posePosition,
  wrapAngle,
  ZOOM_SECS,
  zoomFactor,
} from './camera-path'
import { FilmLinks } from './FilmLinks'
import {
  type Placement,
  cameraDistance,
  circleRadius,
  seatPlacements,
  standingPlacements,
} from './layout'
import { arrangeLabels } from './name-labels'
import { arrangeBubbles } from './chat-bubbles'
import type { Palette } from './palette'
import { skyState } from './sky-state'
import { Victory } from './Victory'
import { useVictoryMood } from './victory-mood'

const CAMERA_EASE = 4
const SHEET_SHIFT = 0.55
const MAX_DRIFT_DELTA = 0.1
const LABEL_EVERY_SECS = 0.1
const NO_WINNERS: readonly string[] = []

function CameraRig({ radius }: { radius: number }) {
  const blend = useRef({ value: cameraMode.getState().overview ? 1 : 0 })
  const orbit = useRef(0)
  const gatherDistance = useRef<number | null>(null)
  const frames = useRef(0)
  const drift = useRef(0)
  const sinceLabels = useRef(LABEL_EVERY_SECS)
  const zoom = useRef({ value: zoomFactor(cameraZoom.getState().level) })

  useEffect(() => {
    let tween: ReturnType<typeof gsap.to> | null = null
    const unsubscribe = cameraZoom.subscribe(({ level }) => {
      tween?.kill()
      tween = gsap.to(zoom.current, {
        value: zoomFactor(level),
        duration: ZOOM_SECS,
        ease: 'power2.inOut',
      })
    })
    return () => {
      unsubscribe()
      tween?.kill()
    }
  }, [])

  useEffect(() => {
    if (frames.current === 0) {
      blend.current.value = cameraMode.getState().overview ? 1 : 0
    }
    let last = cameraMode.getState().overview
    let tween: ReturnType<typeof gsap.to> | null = null
    const unsubscribe = cameraMode.subscribe(({ overview }) => {
      if (overview === last) {
        return
      }
      last = overview
      tween?.kill()
      if (overview && blend.current.value === 0) {
        orbit.current = 0
      }
      if (!overview && blend.current.value >= 1) {
        orbit.current = wrapAngle(orbit.current)
      }
      if (frames.current === 0) {
        blend.current.value = overview ? 1 : 0
        return
      }
      tween = gsap.to(blend.current, {
        value: overview ? 1 : 0,
        duration: FLY_SECS,
        ease: 'power2.inOut',
      })
    })
    return () => {
      unsubscribe()
      tween?.kill()
    }
  }, [])

  useFrame((state, delta) => {
    const camera = state.camera
    if (!(camera instanceof PerspectiveCamera)) {
      return
    }
    frames.current += 1
    if (!cameraSpin.dragging && cameraSpin.velocity !== 0) {
      const next = coast(cameraSpin.angle, cameraSpin.velocity, delta)
      cameraSpin.angle = next.angle
      cameraSpin.velocity = next.velocity
    }
    if (cameraSpin.dragging || cameraSpin.velocity !== 0 || gsap.isTweening(cameraSpin)) {
      drift.current = 0
    } else {
      const drifting = isZoomedOut(cameraZoom.getState().level)
      const step = Math.min(delta, MAX_DRIFT_DELTA)
      drift.current = driftSpeed(drift.current, drifting, step)
      cameraSpin.angle += drift.current * step
    }
    if (cameraMode.getState().overview) {
      orbit.current = orbitStep(orbit.current, delta)
    }
    const aspect = state.size.width / Math.max(1, state.size.height)
    const target = cameraDistance(aspect, camera.fov, radius + 1.6, radius + 1)
    const ease = Math.min(1, delta * CAMERA_EASE)
    const previous = gatherDistance.current
    const gathered = previous === null ? target : previous + (target - previous) * ease
    gatherDistance.current = gathered
    const pose = blendPose(
      {
        angle: cameraSpin.angle,
        elevation: GATHERING_ELEVATION,
        distance: gathered * zoom.current.value,
        lookY: GATHERING_LOOK_LIFT - radius * SHEET_SHIFT,
      },
      {
        angle: orbit.current,
        elevation: OVERVIEW_ELEVATION,
        distance: cameraDistance(aspect, camera.fov, OVERVIEW_HALF_WIDTH, OVERVIEW_HALF_WIDTH),
        lookY: 0,
      },
      blend.current.value,
    )
    camera.position.set(...posePosition(pose))
    camera.lookAt(0, pose.lookY, 0)
    const fog = state.scene.fog
    if (fog instanceof Fog) {
      const [near, far] = fogRange(pose.distance, gathered, skyState.nightness)
      fog.near = near
      fog.far = far
    }
    sinceLabels.current += delta
    if (sinceLabels.current >= LABEL_EVERY_SECS) {
      sinceLabels.current = 0
      camera.updateMatrixWorld()
      arrangeLabels(camera, state.size, zoom.current.value)
      arrangeBubbles()
    }
  })
  return null
}

type Seated = Pick<
  PlayerView,
  'id' | 'nickname' | 'seat' | 'connected' | 'alive' | 'is_host' | 'role' | 'turned'
>

function filmSeats(
  cast: readonly FilmPlayer[],
  beat: FilmBeat,
  hostId: string | undefined,
): readonly Seated[] {
  return cast.map((player) => ({
    ...player,
    connected: true,
    alive: !beat.dead.has(player.id),
    turned: beat.turned.has(player.id),
    is_host: player.id === hostId,
  }))
}

export function Gathering({ palette }: { palette: Palette }) {
  const players = useRoom((state) => (state.end === null ? state.view?.players : undefined))
  const you = useRoom((state) => state.view?.you)
  const youId = you?.player_id
  const hostId = useRoom((state) => state.view?.room.host_id)
  const beat = useFilmBeat()
  const beatIndex = useFilm((state) => state.index)
  const cast = useFilm((state) => state.cast)
  const seated = useMemo<readonly Seated[]>(
    () =>
      beat === null
        ? (players ?? []).filter((player) => !player.is_spectator).sort(bySeat)
        : filmSeats(cast, beat, hostId),
    [players, beat, cast, hostId],
  )
  const standing = useMemo(
    () => (players ?? []).filter((player) => player.is_spectator).sort(bySeat),
    [players],
  )
  const radius = circleRadius(seated.length)
  const seats = useMemo(() => seatPlacements(seated.length, radius), [seated.length, radius])
  const spots = standingPlacements(standing.length, radius)

  const places = useMemo(
    () =>
      new Map(
        seated.flatMap((player, index) => {
          const seat = seats[index]
          return seat ? [[player.id, seat] as const] : []
        }),
      ),
    [seated, seats],
  )
  const celebrating = useVictoryMood() !== null
  const winnerIds = useRoom((state) => state.view?.phase.result?.winners ?? NO_WINNERS)
  const winners = useMemo(
    () => winnerIds.flatMap((id) => places.get(id) ?? []),
    [winnerIds, places],
  )

  const avatar = (player: Seated, placement: Placement | undefined, pose: AvatarPose) => {
    if (!placement) {
      return null
    }
    return (
      <Suspense key={player.id} fallback={null}>
        <Avatar
          playerId={player.id}
          placement={placement}
          model={characterForSeat(player.seat)}
          pose={pose}
          nickname={player.nickname}
          nameColor={beat === null ? nameColor(you, player.id) : undefined}
          isYou={player.id === youId}
          isHost={player.is_host}
          connected={player.connected}
          alive={player.alive}
          role={beat !== null && player.role !== null ? roleName(player.role, player.turned) : null}
          focused={beat?.focus.includes(player.id) ?? false}
        />
      </Suspense>
    )
  }

  return (
    <>
      {seated.map((player, index) =>
        avatar(
          player,
          seats[index],
          celebrating && winnerIds.includes(player.id) ? 'emote-yes' : 'sit',
        ),
      )}
      {standing.map((player, index) => avatar(player, spots[index], 'idle'))}
      {beat !== null && <FilmLinks key={beatIndex} links={beat.links} places={places} />}
      <Victory palette={palette} winners={winners} />
      <CameraRig radius={radius} />
    </>
  )
}
