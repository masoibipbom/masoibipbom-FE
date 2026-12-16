import {
  type BufferGeometry,
  Color,
  CylinderGeometry,
  OctahedronGeometry,
  PlaneGeometry,
} from 'three'
import { groundScatter, type Scatter } from './layout'
import type { Palette } from './palette'
import { mergePainted } from './vertex-paint'

const PATCH_SEED = 20261222
const NEAR_PATCHES = 16
const FAR_PATCHES = 44
const NEAR_RADIUS = 4.4
const PER_PATCH = 7
const PATCH_RADIUS = 0.75
const MIDDLE_RADIUS = 7.2
const MAX_RADIUS = 20
const PETALS = 5
const STEM = 0.2

export function flowerPatches(): Scatter[] {
  const patches = [
    ...groundScatter(PATCH_SEED, NEAR_PATCHES, NEAR_RADIUS, MIDDLE_RADIUS),
    ...groundScatter(PATCH_SEED + 100, FAR_PATCHES, MIDDLE_RADIUS, MAX_RADIUS),
  ]
  return patches.flatMap((patch, index) =>
    groundScatter(PATCH_SEED + index + 1, PER_PATCH, 0, PATCH_RADIUS).map((flower, order) => ({
      ...flower,
      x: flower.x + patch.x,
      z: flower.z + patch.z,
      variant: order % 4 === 0 ? flower.variant : patch.variant,
    })),
  )
}

export function createFlowerGeometry(palette: Palette): BufferGeometry {
  const petals = Array.from({ length: PETALS }, (_, index) => ({
    geometry: new PlaneGeometry(0.075, 0.1)
      .rotateX(-Math.PI / 2)
      .translate(0, 0, 0.065)
      .rotateX(-0.35)
      .rotateY((index / PETALS) * Math.PI * 2)
      .translate(0, STEM, 0),
    color: new Color(1, 1, 1),
  }))
  return mergePainted([
    ...petals,
    {
      geometry: new CylinderGeometry(0.008, 0.012, STEM, 3, 1, true).translate(0, STEM / 2, 0),
      color: new Color(palette.moss),
    },
    {
      geometry: new OctahedronGeometry(0.03, 0).translate(0, STEM + 0.02, 0),
      color: new Color(palette.amber),
    },
  ])
}
