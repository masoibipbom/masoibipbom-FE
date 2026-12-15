import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Material, Mesh, MeshStandardMaterial, type Object3D } from 'three'
import { mountainRange } from './mountain-layout'
import { skyState } from './sky-state'
import { MOUNTAIN_MODELS, type MountainModel, mountainModelUrl } from './village-models'

const MOUNTAIN_SEED = 20261215
export const HAZE_SHARE = 0.4

function hazed(source: Material, cache: Map<Material, MeshStandardMaterial>): Material {
  if (!(source instanceof MeshStandardMaterial)) {
    return source
  }
  const existing = cache.get(source)
  if (existing) {
    return existing
  }
  const material = source.clone()
  material.fog = false
  material.color.multiplyScalar(1 - HAZE_SHARE)
  cache.set(source, material)
  return material
}

export function Mountains() {
  const scenes = useGLTF(MOUNTAIN_MODELS.map(mountainModelUrl), false, false)
  const { objects, materials } = useMemo(() => {
    const byModel = new Map<MountainModel, Object3D>()
    MOUNTAIN_MODELS.forEach((model, index) => {
      const gltf = scenes[index]
      if (gltf) {
        byModel.set(model, gltf.scene)
      }
    })
    const cache = new Map<Material, MeshStandardMaterial>()
    const built: Object3D[] = []
    for (const piece of mountainRange(MOUNTAIN_SEED)) {
      const source = byModel.get(piece.model)
      if (!source) {
        continue
      }
      const object = source.clone(true)
      object.position.set(piece.x, piece.y, piece.z)
      object.rotation.set(0, piece.rotation, 0)
      object.scale.setScalar(piece.scale)
      object.traverse((child) => {
        if (child instanceof Mesh) {
          child.material = Array.isArray(child.material)
            ? child.material.map((material: Material) => hazed(material, cache))
            : hazed(child.material, cache)
          child.receiveShadow = false
          child.castShadow = false
        }
      })
      built.push(object)
    }
    return { objects: built, materials: [...cache.values()] }
  }, [scenes])

  useEffect(
    () => () => {
      for (const material of materials) {
        material.dispose()
      }
    },
    [materials],
  )

  useFrame(() => {
    for (const material of materials) {
      material.emissive.copy(skyState.sky).multiplyScalar(HAZE_SHARE)
    }
  })

  return (
    <group>
      {objects.map((object) => (
        <primitive key={object.uuid} object={object} />
      ))}
    </group>
  )
}
