import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, DoubleSide, type InstancedMesh, Object3D } from 'three'
import { createIvyGeometry, type IvyLeaf, ivyLeaves } from './ivy'
import type { Prop } from './layout'
import { mixedHex, type Palette } from './palette'
import { joinHooks } from './torch-glow'
import { walkerGlow } from './walker-glow'
import { swayHooks } from './wind'

const IVY_HOOKS = joinHooks(walkerGlow.hooks, swayHooks({ reach: 0.02, height: 1.6 }))
const LEAF_SIZE = 1.15

function placeLeaves(mesh: InstancedMesh | null, leaves: readonly IvyLeaf[], palette: Palette) {
  if (!mesh) {
    return
  }
  const dummy = new Object3D()
  const tones = [
    new Color(mixedHex(palette, 'moss', 'stone-dark', 0.25)),
    new Color(mixedHex(palette, 'moss-deep', 'stone-dark', 0.15)),
    new Color(mixedHex(palette, 'moss', 'moss-deep', 0.4)),
    new Color(mixedHex(palette, 'moss-deep', 'wolf', 0.3)),
  ]
  leaves.forEach(({ x, y, z, facing, roll, scale, variant }, index) => {
    dummy.position.set(x, y, z)
    dummy.rotation.set(0, facing, roll, 'YXZ')
    dummy.scale.setScalar(scale * LEAF_SIZE)
    dummy.updateMatrix()
    mesh.setMatrixAt(index, dummy.matrix)
    mesh.setColorAt(index, tones[variant % tones.length] ?? new Color(palette.moss))
  })
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true
  }
  mesh.computeBoundingSphere()
}

export function HouseIvy({
  props,
  palette,
}: {
  readonly props: readonly Prop[]
  readonly palette: Palette
}) {
  const leaves = useMemo(() => ivyLeaves(props.filter(({ kind }) => kind === 'house')), [props])
  const geometry = useMemo(() => createIvyGeometry(), [])
  const mesh = useRef<InstancedMesh>(null)
  useEffect(() => () => geometry.dispose(), [geometry])
  useLayoutEffect(() => placeLeaves(mesh.current, leaves, palette), [leaves, palette])
  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, leaves.length]} receiveShadow>
      <meshStandardMaterial side={DoubleSide} flatShading {...IVY_HOOKS} />
    </instancedMesh>
  )
}
