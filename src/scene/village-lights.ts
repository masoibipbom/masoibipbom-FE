import type { Prop } from './layout'

export type LightSpot = {
  readonly x: number
  readonly y: number
  readonly z: number
  readonly rotation: number
  readonly scale: number
}

const WINDOW_SIDE = 0.35
const WINDOW_HEIGHT = 0.6
const WINDOW_FRONT = 0.515
const LAMP_HEIGHT = 1.5

export function windowSpots(props: readonly Prop[]): LightSpot[] {
  return props
    .filter((prop) => prop.kind === 'house')
    .flatMap((house) =>
      [-WINDOW_SIDE, WINDOW_SIDE].map((side) => {
        const right = side * house.scale
        const front = WINDOW_FRONT * house.scale
        return {
          x: house.x + right * Math.cos(house.rotation) + front * Math.sin(house.rotation),
          y: WINDOW_HEIGHT * house.scale,
          z: house.z - right * Math.sin(house.rotation) + front * Math.cos(house.rotation),
          rotation: house.rotation,
          scale: house.scale,
        }
      }),
    )
}

export function lampSpots(props: readonly Prop[]): LightSpot[] {
  return props
    .filter((prop) => prop.kind === 'lantern')
    .map((lamp) => ({
      x: lamp.x,
      y: LAMP_HEIGHT * lamp.scale,
      z: lamp.z,
      rotation: lamp.rotation,
      scale: lamp.scale,
    }))
}
