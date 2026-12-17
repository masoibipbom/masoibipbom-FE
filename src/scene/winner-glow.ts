import { AdditiveBlending, CircleGeometry, InstancedMesh, MeshBasicMaterial, Object3D } from 'three'
import type { Placement } from './layout'
import { LIGHT_POOL_ORDER, lightPoolTexture } from './light-pool'
import type { Palette } from './palette'

const MAX_WINNERS = 32
const GLOW_RADIUS = 1.05
const GLOW_HEIGHT = 0.05
const GLOW_OPACITY = 0.55

export type WinnerGlow = {
  readonly root: InstancedMesh
  readonly place: (winners: readonly Placement[]) => void
  readonly shine: (time: number, share: number) => void
  readonly dispose: () => void
}

export function createWinnerGlow(palette: Palette): WinnerGlow {
  const map = lightPoolTexture()
  const geometry = new CircleGeometry(GLOW_RADIUS, 24).rotateX(-Math.PI / 2)
  const material = new MeshBasicMaterial({
    color: palette.sunrise,
    map,
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false,
    fog: false,
  })
  const root = new InstancedMesh(geometry, material, MAX_WINNERS)
  root.count = 0
  root.visible = false
  root.frustumCulled = false
  root.renderOrder = LIGHT_POOL_ORDER
  const dummy = new Object3D()
  return {
    root,
    place: (winners) => {
      root.count = Math.min(MAX_WINNERS, winners.length)
      winners.slice(0, MAX_WINNERS).forEach(({ x, z }, index) => {
        dummy.position.set(x, GLOW_HEIGHT, z)
        dummy.updateMatrix()
        root.setMatrixAt(index, dummy.matrix)
      })
      root.instanceMatrix.needsUpdate = true
    },
    shine: (time, share) => {
      root.visible = share > 0 && root.count > 0
      material.opacity = GLOW_OPACITY * share * (1 + Math.sin(time * 2.2) * 0.15)
    },
    dispose: () => {
      root.dispose()
      geometry.dispose()
      material.dispose()
      map.dispose()
    },
  }
}
