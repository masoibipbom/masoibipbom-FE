export const GATHERING_ELEVATION = 0.62
export const GATHERING_LOOK_LIFT = 1.5
export const OVERVIEW_ELEVATION = 0.9
export const OVERVIEW_HALF_WIDTH = 12
export const ORBIT_SECS = 80
export const FLY_SECS = 2.5
export const FOG_NEAR = 16
export const FOG_FAR = 40
export const DAY_FOG_RETREAT = 5

export type CameraPose = {
  readonly angle: number
  readonly elevation: number
  readonly distance: number
  readonly lookY: number
}

export type Vec3 = readonly [number, number, number]

const lerp = (from: number, to: number, t: number) => from + (to - from) * t

export function clamp01(t: number): number {
  return Math.min(1, Math.max(0, t))
}

export function wrapAngle(angle: number): number {
  const turn = 2 * Math.PI
  const wrapped = ((angle % turn) + turn) % turn
  return wrapped > Math.PI ? wrapped - turn : wrapped
}

export function blendPose(gathering: CameraPose, overview: CameraPose, t: number): CameraPose {
  const k = clamp01(t)
  return {
    angle: lerp(gathering.angle, overview.angle, k),
    elevation: lerp(gathering.elevation, overview.elevation, k),
    distance: lerp(gathering.distance, overview.distance, k),
    lookY: lerp(gathering.lookY, overview.lookY, k),
  }
}

export function posePosition(pose: CameraPose): Vec3 {
  const ground = Math.cos(pose.elevation) * pose.distance
  return [
    Math.sin(pose.angle) * ground,
    Math.sin(pose.elevation) * pose.distance,
    Math.cos(pose.angle) * ground,
  ]
}

export function orbitStep(angle: number, deltaSecs: number): number {
  return angle + (2 * Math.PI * deltaSecs) / ORBIT_SECS
}

export function fogRange(
  distance: number,
  gatheringDistance: number,
  nightness: number,
): [number, number] {
  const extra = Math.max(0, distance - gatheringDistance) + DAY_FOG_RETREAT * (1 - nightness)
  return [FOG_NEAR + extra, FOG_FAR + extra]
}

export const ZOOM_STEPS = [0.7, 1, 1.5, 2.2] as const
export const DEFAULT_ZOOM = 1
export const ZOOM_SECS = 0.6

export function zoomStep(level: number, change: number): number {
  return Math.min(ZOOM_STEPS.length - 1, Math.max(0, level + change))
}

export function isFarthestZoom(level: number): boolean {
  return level === ZOOM_STEPS.length - 1
}

export function isZoomedOut(level: number): boolean {
  return level > DEFAULT_ZOOM
}

export function zoomFactor(level: number): number {
  return ZOOM_STEPS[zoomStep(level, 0)] ?? 1
}
