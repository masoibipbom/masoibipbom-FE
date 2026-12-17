import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import { InstancedMesh, Matrix4, Mesh } from 'three'
import { Bridge } from './Bridge'
import { HouseIvy } from './HouseIvy'
import { paintGothic } from './gothic-material'
import {
  batchPlacements,
  forestPlacements,
  type InstanceBatch,
  villagePlacements,
} from './model-instances'
import type { Palette } from './palette'
import { River } from './River'
import { FOREST_LAYOUT, VILLAGE_LAYOUT } from './village-plan'
import { VillageLights } from './VillageLights'
import { Well } from './Well'

const BATCHES = batchPlacements([
  ...villagePlacements(VILLAGE_LAYOUT),
  ...forestPlacements(FOREST_LAYOUT),
])

const WELLS = VILLAGE_LAYOUT.filter((prop) => prop.kind === 'well')

function ModelBatch({ batch, palette }: { batch: InstanceBatch; palette: Palette }) {
  const gltf = useGLTF(batch.url, false, false)
  const meshes = useMemo(() => {
    const scene = paintGothic(gltf.scene, batch.pack, palette)
    scene.updateMatrixWorld(true)
    const toRoot = scene.matrixWorld.clone().invert()
    const placed = new Matrix4()
    const made: InstancedMesh[] = []
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) {
        return
      }
      const local = toRoot.clone().multiply(object.matrixWorld)
      const mesh = new InstancedMesh(object.geometry, object.material, batch.matrices.length)
      batch.matrices.forEach((matrix, index) => {
        mesh.setMatrixAt(index, placed.multiplyMatrices(matrix, local))
      })
      mesh.instanceMatrix.needsUpdate = true
      mesh.castShadow = batch.castShadow
      mesh.receiveShadow = true
      mesh.computeBoundingSphere()
      made.push(mesh)
    })
    return made
  }, [gltf.scene, batch, palette])

  useEffect(() => () => meshes.forEach((mesh) => mesh.dispose()), [meshes])

  return (
    <>
      {meshes.map((mesh) => (
        <primitive key={mesh.uuid} object={mesh} />
      ))}
    </>
  )
}

export function Village({ palette }: { palette: Palette }) {
  return (
    <group>
      {BATCHES.map((batch) => (
        <ModelBatch key={batch.key} batch={batch} palette={palette} />
      ))}
      {WELLS.map((prop, index) => (
        <Well
          key={index}
          palette={palette}
          position={[prop.x, 0, prop.z]}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      ))}
      <VillageLights props={VILLAGE_LAYOUT} palette={palette} />
      <HouseIvy props={VILLAGE_LAYOUT} palette={palette} />
      <River palette={palette} />
      <Bridge palette={palette} />
    </group>
  )
}
