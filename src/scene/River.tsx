import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { type InstancedMesh, Object3D } from 'three'
import { mixedHex, type Palette } from './palette'
import { createRiverSurface } from './river-surface'
import { riverPebbles } from './river-pebbles'

export function River({ palette }: { palette: Palette }) {
  const surface = useMemo(() => createRiverSurface(palette), [palette])
  const pebbles = useMemo(() => riverPebbles(), [])
  const stones = useRef<InstancedMesh>(null)

  useEffect(() => () => surface.dispose(), [surface])

  useLayoutEffect(() => {
    const mesh = stones.current
    if (!mesh) {
      return
    }
    const dummy = new Object3D()
    pebbles.forEach(({ x, z, rotation, scale }, index) => {
      dummy.position.set(x, 0.03, z)
      dummy.rotation.set(0, rotation, 0)
      dummy.scale.set(scale, scale * 0.6, scale * 0.8)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [pebbles])

  useFrame((_, delta) => surface.flow(delta))

  return (
    <group>
      <mesh geometry={surface.bank} material={surface.bankMaterial} receiveShadow />
      <mesh geometry={surface.water} material={surface.waterMaterial} receiveShadow />
      <instancedMesh ref={stones} args={[undefined, undefined, pebbles.length]} receiveShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={mixedHex(palette, 'stone', 'stone-dark', 0.25)} flatShading />
      </instancedMesh>
    </group>
  )
}
