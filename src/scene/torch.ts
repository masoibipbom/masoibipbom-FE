import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  CylinderGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from 'three'
import { createFlame, type Flame } from './flame'
import { LIGHT_POOL_ORDER, lightPoolTexture } from './light-pool'
import type { Palette } from './palette'
import { mergePainted } from './vertex-paint'

const LIT_FROM = 0.3
const LIT_FULL = 0.6
const FLAME_SIZE = { width: 0.3, height: 0.34 }
const POOL_RADIUS = 2.2
const STICK_TOP = 0.3

export function torchShare(nightness: number): number {
  return Math.min(1, Math.max(0, (nightness - LIT_FROM) / (LIT_FULL - LIT_FROM)))
}

export function flicker(time: number): number {
  return 1 + Math.sin(time * 12) * 0.12 + Math.sin(time * 7.3 + 1) * 0.08
}

export function shinePools(kit: TorchKit, opacity: number): void {
  kit.poolMaterial.opacity = opacity
}

export type TorchKit = {
  readonly createTorch: () => { readonly torch: Mesh; readonly flame: Flame }
  readonly createPool: () => Mesh
  readonly poolMaterial: MeshBasicMaterial
  readonly dispose: () => void
}

export function createTorchKit(palette: Palette): TorchKit {
  const wood = new Color(palette.wood)
  const flames: Flame[] = []
  const stick = mergePainted([
    {
      geometry: new CylinderGeometry(0.018, 0.013, 0.42, 5).translate(0, STICK_TOP - 0.21, 0),
      color: wood,
    },
    {
      geometry: new CylinderGeometry(0.036, 0.026, 0.08, 6).translate(0, STICK_TOP, 0),
      color: new Color(palette['stone-dark']),
    },
  ])
  const pool = new CircleGeometry(POOL_RADIUS, 24).rotateX(-Math.PI / 2)
  const poolMap = lightPoolTexture()
  const stickMaterial = new MeshStandardMaterial({ vertexColors: true, flatShading: true })
  const poolMaterial = new MeshBasicMaterial({
    color: palette.amber,
    map: poolMap,
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false,
    fog: false,
  })
  return {
    createTorch: () => {
      const torch = new Mesh(stick, stickMaterial)
      const flame = createFlame(palette, FLAME_SIZE)
      flame.mesh.position.y = STICK_TOP + 0.01
      flames.push(flame)
      torch.add(flame.mesh)
      return { torch, flame }
    },
    createPool: () => {
      const mesh = new Mesh(pool, poolMaterial)
      mesh.renderOrder = LIGHT_POOL_ORDER
      return mesh
    },
    poolMaterial,
    dispose: () => {
      for (const item of [...flames, stick, pool, poolMap, stickMaterial, poolMaterial]) {
        item.dispose()
      }
    },
  }
}
