import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, type InstancedMesh, Object3D } from 'three'
import { type AnimalModel, createAnimalModel } from './animal-models'
import { type Animal, animalPose, HERD, type Species } from './herd'
import { mixedHex, type Palette } from './palette'

const SPECIES: readonly Species[] = ['cow', 'horse', 'chicken']
const MAX_DELTA = 0.1

type Rig = { readonly body: Object3D; readonly head: Object3D }

function createRig(model: AnimalModel): Rig {
  const body = new Object3D()
  const head = new Object3D()
  head.position.set(...model.neck)
  body.add(head)
  return { body, head }
}

function poseHerd(
  species: Species,
  herd: readonly Animal[],
  model: AnimalModel,
  rig: Rig,
  elapsedSecs: number,
  bodies: InstancedMesh,
  heads: InstancedMesh,
): void {
  herd.forEach((animal, index) => {
    const { x, z, rotation, nod } = animalPose(species, animal, elapsedSecs)
    rig.body.position.set(x, 0, z)
    rig.body.rotation.set(0, rotation, 0)
    rig.body.scale.setScalar(animal.scale)
    rig.head.rotation.set(nod * model.nodAngle, 0, 0)
    rig.body.updateMatrixWorld()
    bodies.setMatrixAt(index, rig.body.matrixWorld)
    heads.setMatrixAt(index, rig.head.matrixWorld)
  })
  bodies.instanceMatrix.needsUpdate = true
  heads.instanceMatrix.needsUpdate = true
}

function Herd({ species, palette }: { readonly species: Species; readonly palette: Palette }) {
  const herd = HERD[species]
  const model = useMemo(() => createAnimalModel(species, palette), [species, palette])
  const rig = useMemo(() => createRig(model), [model])
  const bodies = useRef<InstancedMesh>(null)
  const heads = useRef<InstancedMesh>(null)
  const elapsed = useRef(0)

  useEffect(
    () => () => {
      model.body.dispose()
      model.head.dispose()
    },
    [model],
  )

  useLayoutEffect(() => {
    if (!bodies.current || !heads.current) {
      return
    }
    for (const mesh of [bodies.current, heads.current]) {
      herd.forEach((animal, index) => {
        mesh.setColorAt(index, new Color(mixedHex(palette, ...animal.coat)))
      })
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true
      }
    }
    poseHerd(species, herd, model, rig, 0, bodies.current, heads.current)
    bodies.current.computeBoundingSphere()
    heads.current.computeBoundingSphere()
  }, [species, herd, model, rig, palette])

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, MAX_DELTA)
    if (bodies.current && heads.current) {
      poseHerd(species, herd, model, rig, elapsed.current, bodies.current, heads.current)
    }
  })

  return (
    <group>
      <instancedMesh
        ref={bodies}
        args={[model.body, undefined, herd.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial vertexColors flatShading />
      </instancedMesh>
      <instancedMesh
        ref={heads}
        args={[model.head, undefined, herd.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial vertexColors flatShading />
      </instancedMesh>
    </group>
  )
}

export function Livestock({ palette }: { palette: Palette }) {
  return SPECIES.map((species) => <Herd key={species} species={species} palette={palette} />)
}
