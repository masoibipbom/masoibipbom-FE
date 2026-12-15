import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Fog, PerspectiveCamera } from 'three'
import type { PlayerView } from '../protocol/generated/PlayerView'
import { bySeat } from '../game/players'
import { useRoom } from '../store/room-store'
import { Avatar } from './Avatar'
import { characterForSeat } from './characters'
import { cameraMode } from './camera-mode'
import { cameraSpin, coast } from './camera-spin'
import { cameraZoom } from './camera-zoom'
import {
  FLY_SECS,
  GATHERING_ELEVATION,
  GATHERING_LOOK_LIFT,
  OVERVIEW_ELEVATION,
  OVERVIEW_HALF_WIDTH,
  blendPose,
  fogRange,
  orbitStep,
  posePosition,
  wrapAngle,
  ZOOM_SECS,
  zoomFactor,
} from './camera-path'
import { cameraDistance, circleRadius, seatPlacements, standingPlacements } from './layout'

const CAMERA_EASE = 4
const SHEET_SHIFT = 0.55

function CameraRig({ radius }: { radius: number }) {
  const blend = useRef({ value: cameraMode.getState().overview ? 1 : 0 })
  const orbit = useRef(0)
  const gatherDistance = useRef<number | null>(null)
  const frames = useRef(0)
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
      const [near, far] = fogRange(pose.distance, gathered)
      fog.near = near
      fog.far = far
    }
  })
  return null
}

export function Gathering() {
  const players = useRoom((state) => (state.end === null ? state.view?.players : undefined))
  const youId = useRoom((state) => state.view?.you.player_id)
  const seated = useMemo(
    () => (players ?? []).filter((player) => !player.is_spectator).sort(bySeat),
    [players],
  )
  const standing = useMemo(
    () => (players ?? []).filter((player) => player.is_spectator).sort(bySeat),
    [players],
  )
  const radius = circleRadius(seated.length)
  const seats = seatPlacements(seated.length, radius)
  const spots = standingPlacements(standing.length, radius)

  const avatar = (player: PlayerView, index: number, pose: 'sit' | 'idle') => {
    const placement = (pose === 'sit' ? seats : spots)[index]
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
          isYou={player.id === youId}
          isHost={player.is_host}
          connected={player.connected}
          alive={player.alive}
        />
      </Suspense>
    )
  }

  return (
    <>
      {seated.map((player, index) => avatar(player, index, 'sit'))}
      {standing.map((player, index) => avatar(player, index, 'idle'))}
      <CameraRig radius={radius} />
    </>
  )
}
