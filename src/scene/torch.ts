import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from 'three'
import { LIGHT_POOL_ORDER, lightPoolTexture } from './light-pool'
import type { Palette } from './palette'
import { mergePainted } from './vertex-paint'

const LIT_FROM = 0.3
const LIT_FULL = 0.6
const FLAME_GLOW = 4
const CORE_GLOW = 6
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
  readonly createTorch: () => { readonly torch: Mesh; readonly flame: Mesh }
  readonly createPool: () => Mesh
  readonly poolMaterial: MeshBasicMaterial
  readonly dispose: () => void
}

export function createTorchKit(palette: Palette): TorchKit {
  const wood = new Color(palette.wood)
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
  const fire = mergePainted([
    {
      geometry: new ConeGeometry(0.048, 0.17, 6).translate(0, 0.085, 0),
      color: new Color(palette.amber).multiplyScalar(FLAME_GLOW),
    },
    {
      geometry: new ConeGeometry(0.028, 0.12, 5).translate(0.008, 0.07, 0.03),
      color: new Color(palette.sunrise).multiplyScalar(CORE_GLOW),
    },
  ])
  const pool = new CircleGeometry(POOL_RADIUS, 24).rotateX(-Math.PI / 2)
  const poolMap = lightPoolTexture()
  const stickMaterial = new MeshStandardMaterial({ vertexColors: true, flatShading: true })
  const fireMaterial = new MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false })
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
      const flame = new Mesh(fire, fireMaterial)
      flame.position.y = STICK_TOP + 0.03
      torch.add(flame)
      return { torch, flame }
    },
    createPool: () => {
      const mesh = new Mesh(pool, poolMaterial)
      mesh.renderOrder = LIGHT_POOL_ORDER
      return mesh
    },
    poolMaterial,
    dispose: () => {
      for (const item of [stick, fire, pool, poolMap, stickMaterial, fireMaterial, poolMaterial]) {
        item.dispose()
      }
    },
  }
}
