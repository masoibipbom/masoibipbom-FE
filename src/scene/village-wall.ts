import { alongBridge, BRIDGE_LENGTH, nearRiver } from './forest-layout'
import { facingCenter, type Placement } from './layout'
import type { Road } from './village-path'

export const WALL_RADIUS = 21.5
export const PANEL_WIDTH = 1.8
export const GATE_HALF_WIDTH = 3.3
const RIVER_OPENING = 0.4
const GATE_X = 4.2
const BRIDGE_END = BRIDGE_LENGTH / 2 - 0.12
const LEAD_IN = 0.8

const gateZ = -Math.sqrt(WALL_RADIUS ** 2 - GATE_X ** 2)

export const GATE: Placement = { x: GATE_X, z: gateZ, facing: facingCenter(GATE_X, gateZ) }

export const GUARD_SPOTS = [
  { x: -2.6, z: 1.9, turn: 0.15, phase: 0 },
  { x: 2.6, z: 1.9, turn: -0.15, phase: 0.45 },
] as const

export const GATE_TORCHES = [
  { x: -2.5, y: 2.5, z: 0.95 },
  { x: 2.5, y: 2.5, z: 0.95 },
] as const

export function atGate(x: number, z: number): { readonly x: number; readonly z: number } {
  const sin = Math.sin(GATE.facing)
  const cos = Math.cos(GATE.facing)
  return { x: GATE.x + x * cos + z * sin, z: GATE.z - x * sin + z * cos }
}

export const GATE_TURN_BACK = 5.5

export const GATE_ROADS: readonly Road[] = [
  [
    { x: 4.8, z: -7.6 },
    { x: 4.6, z: -10.2 },
    alongBridge(BRIDGE_END + LEAD_IN),
    alongBridge(BRIDGE_END),
  ],
  [
    alongBridge(-BRIDGE_END),
    alongBridge(-BRIDGE_END - LEAD_IN),
    { x: GATE_X + 0.1, z: gateZ + 1.6 },
    { x: GATE_X, z: gateZ },
    { x: GATE_X + 0.5, z: gateZ - 2.6 },
    { x: GATE_X - 1.2, z: gateZ - 6 },
    { x: GATE_X + 1.4, z: gateZ - 9.5 },
    { x: GATE_X - 0.6, z: gateZ - 13.5 },
    { x: GATE_X + 1, z: gateZ - 18 },
  ],
]

export function wallPanels(): Placement[] {
  const count = Math.floor((Math.PI * 2 * WALL_RADIUS) / PANEL_WIDTH)
  const start = Math.atan2(GATE.z, GATE.x)
  return Array.from({ length: count }, (_, index) => {
    const angle = start + ((index + 0.5) / count) * Math.PI * 2
    const x = WALL_RADIUS * Math.cos(angle)
    const z = WALL_RADIUS * Math.sin(angle)
    return { x, z, facing: facingCenter(x, z) }
  }).filter(
    ({ x, z }) =>
      !nearRiver(x, z, RIVER_OPENING) &&
      Math.hypot(x - GATE.x, z - GATE.z) > GATE_HALF_WIDTH + PANEL_WIDTH / 2 - 0.4,
  )
}

export function nearWall(x: number, z: number, margin: number): boolean {
  return (
    Math.abs(Math.hypot(x, z) - WALL_RADIUS) < margin ||
    Math.hypot(x - GATE.x, z - GATE.z) < GATE_HALF_WIDTH + margin
  )
}
