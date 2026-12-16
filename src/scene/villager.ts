import {
  type AnimationAction,
  type BufferGeometry,
  Color,
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Quaternion,
  Vector3,
} from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import type { CharacterModel } from './characters'
import { clothFlow, type Stride } from './cloth-flow'
import { joinHooks } from './torch-glow'
import { walkerGlow } from './walker-glow'

export const VILLAGER_MODEL: CharacterModel = 'character-male-a'
export const VILLAGER_SCALE = 1.6

const SHADE = 0.35
const CLOTH_GLOW = 0.045
const OWN_TORCH = 0.45
const HAND_REACH = 0.17
const HOLDING = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 3)

export type Villager = {
  readonly root: Object3D
  readonly cloth: MeshStandardMaterial
  readonly body: MeshStandardMaterial
  readonly arm: Object3D | undefined
  readonly stride: Stride
}

export function createVillager(
  scene: Object3D,
  cloak: BufferGeometry,
  color: string,
  glow: string,
): Villager {
  const root = cloneSkinned(scene)
  const cloth = new MeshStandardMaterial({
    color,
    vertexColors: true,
    flatShading: true,
    side: DoubleSide,
    emissive: glow,
    emissiveIntensity: 0,
  })
  const stride: Stride = { value: 0 }
  Object.assign(cloth, joinHooks(clothFlow(stride), walkerGlow.dimmed(OWN_TORCH)))
  const body = new MeshStandardMaterial({ color: new Color(color).multiplyScalar(SHADE) })
  root.traverse((object) => {
    if (object instanceof Mesh) {
      object.visible = object.name === 'body-mesh'
      object.material = body
      object.castShadow = true
      object.receiveShadow = true
    }
  })
  const garment = new Mesh(cloak, cloth)
  garment.castShadow = true
  garment.receiveShadow = true
  root.getObjectByName('torso')?.add(garment)
  return { root, cloth, body, arm: root.getObjectByName('arm-right'), stride }
}

export function giveItem({ arm }: Villager, item: Object3D): void {
  item.position.set(-HAND_REACH, 0, 0)
  arm?.add(item)
}

export function holdOut({ arm }: Villager, share: number): void {
  arm?.quaternion.slerp(HOLDING, share)
}

export function warmCloth({ cloth }: Villager, share: number): void {
  cloth.emissiveIntensity = CLOTH_GLOW * share
}

export function disposeVillager({ cloth, body }: Villager): void {
  cloth.dispose()
  body.dispose()
}

export function startAnimation(action: AnimationAction, rate: number, offset: number): void {
  action.reset().setEffectiveTimeScale(rate).play()
  action.time = offset * action.getClip().duration
}
