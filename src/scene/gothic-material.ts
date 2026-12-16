import {
  CanvasTexture,
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  type Texture,
} from 'three'
import { tintPixels, villageRamps } from './gothic-tint'
import type { Palette } from './palette'

export type ModelPack = 'town' | 'forest'

const COLORMAP_SIZE = 256

const materials = new Map<ModelPack, MeshStandardMaterial>()
const painted = new WeakSet<Object3D>()

function tintedTexture(source: Texture, palette: Palette): Texture {
  const canvas = document.createElement('canvas')
  canvas.width = COLORMAP_SIZE
  canvas.height = COLORMAP_SIZE
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const image: unknown = source.image
  if (!context || !(image instanceof ImageBitmap || image instanceof HTMLImageElement)) {
    return source
  }
  context.imageSmoothingEnabled = false
  context.drawImage(image, 0, 0, COLORMAP_SIZE, COLORMAP_SIZE)
  const data = context.getImageData(0, 0, COLORMAP_SIZE, COLORMAP_SIZE)
  tintPixels(data.data, villageRamps(palette))
  context.putImageData(data, 0, 0)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = source.colorSpace
  texture.flipY = source.flipY
  texture.wrapS = source.wrapS
  texture.wrapT = source.wrapT
  return texture
}

function packMaterial(pack: ModelPack, source: Texture, palette: Palette): MeshStandardMaterial {
  const known = materials.get(pack)
  if (known) {
    return known
  }
  const material = new MeshStandardMaterial({
    map: tintedTexture(source, palette),
    roughness: 1,
    metalness: 0,
    side: DoubleSide,
  })
  materials.set(pack, material)
  return material
}

export function paintGothic(scene: Object3D, pack: ModelPack, palette: Palette): Object3D {
  if (painted.has(scene)) {
    return scene
  }
  scene.traverse((object) => {
    if (
      object instanceof Mesh &&
      object.material instanceof MeshStandardMaterial &&
      object.material.map
    ) {
      object.material = packMaterial(pack, object.material.map, palette)
    }
  })
  painted.add(scene)
  return scene
}
