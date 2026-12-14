import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo } from 'react'
import { PerspectiveCamera } from 'three'
import type { PlayerView } from '../protocol/generated/PlayerView'
import { useRoom } from '../store/room-store'
import { Avatar } from './Avatar'
import { characterForSeat } from './characters'
import { cameraDistance, circleRadius, seatPlacements, standingPlacements } from './layout'

const CAMERA_ELEVATION = 0.62
const CAMERA_EASE = 4
const SHEET_SHIFT = 0.55

function bySeat(a: PlayerView, b: PlayerView): number {
  return a.seat - b.seat
}

function CameraRig({ radius }: { radius: number }) {
  useFrame((state, delta) => {
    const camera = state.camera
    if (!(camera instanceof PerspectiveCamera)) {
      return
    }
    const aspect = state.size.width / Math.max(1, state.size.height)
    const distance = cameraDistance(aspect, camera.fov, radius + 1.6, radius + 1)
    const targetY = Math.sin(CAMERA_ELEVATION) * distance
    const targetZ = Math.cos(CAMERA_ELEVATION) * distance
    const ease = Math.min(1, delta * CAMERA_EASE)
    camera.position.set(
      camera.position.x * (1 - ease),
      camera.position.y + (targetY - camera.position.y) * ease,
      camera.position.z + (targetZ - camera.position.z) * ease,
    )
    camera.lookAt(0, -radius * SHEET_SHIFT, 0)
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
          placement={placement}
          model={characterForSeat(player.seat)}
          pose={pose}
          nickname={player.nickname}
          isYou={player.id === youId}
          isHost={player.is_host}
          connected={player.connected}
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
