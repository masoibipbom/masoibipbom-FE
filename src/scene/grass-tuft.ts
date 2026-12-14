const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
const BLADE_WIDTH = 0.06
const BASE_SPREAD = 0.05
const LEAN = 0.14

export const TUFT_BLADES = 7

export function bladeHeight(index: number): number {
  return 0.32 + ((index * 37) % 10) * 0.025
}

export function tuftPositions(blades: number = TUFT_BLADES): Float32Array {
  const positions = new Float32Array(blades * 9)
  for (let index = 0; index < blades; index += 1) {
    const angle = index * GOLDEN_ANGLE
    const outX = Math.cos(angle)
    const outZ = Math.sin(angle)
    const sideX = -outZ * (BLADE_WIDTH / 2)
    const sideZ = outX * (BLADE_WIDTH / 2)
    const baseX = outX * BASE_SPREAD
    const baseZ = outZ * BASE_SPREAD
    const height = bladeHeight(index)
    positions.set(
      [
        baseX - sideX,
        0,
        baseZ - sideZ,
        baseX + sideX,
        0,
        baseZ + sideZ,
        baseX + outX * LEAN,
        height,
        baseZ + outZ * LEAN,
      ],
      index * 9,
    )
  }
  return positions
}
