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
import { joinHooks, type ShaderHooks } from './torch-glow'
import { walkerGlow } from './walker-glow'
import { wallCover } from './wall-cover'
import { wallTexture } from './wall-texture'
import { swayHooks } from './wind'
import { surfaceDetail, LEAF_MARK, ROOF_MARK } from './surface-detail'

export type ModelPack = 'town' | 'town-wall' | 'town-door' | 'forest' | 'forest-shelter'

const COLORMAP_SIZE = 256
const DOOR_MESH = 'door'
const DETAIL_SCALE = { roof: 2, leaf: 1.6 }

const boards = new Map<Palette, Texture>()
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

const LEAF_SWAY = swayHooks({
  reach: 0.11,
  height: 3.2,
  leavesOnly: { from: (ROOF_MARK + LEAF_MARK) / 2, to: (LEAF_MARK + 255) / 2 },
})

function boardTexture(palette: Palette): Texture {
  const known = boards.get(palette) ?? wallTexture(palette)
  boards.set(palette, known)
  return known
}

function packDetail(pack: ModelPack, palette: Palette): ShaderHooks {
  switch (pack) {
    case 'town-wall':
      return wallCover(palette, boardTexture(palette), 'wall')
    case 'town-door':
      return wallCover(palette, boardTexture(palette), 'door')
    case 'forest-shelter':
      return surfaceDetail('marked-map-roof', DETAIL_SCALE)
    case 'town':
    case 'forest':
      return joinHooks(surfaceDetail('marked-map', DETAIL_SCALE), LEAF_SWAY)
  }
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
  Object.assign(material, joinHooks(packDetail(pack, palette), walkerGlow.hooks))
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
      object.material = packMaterial(
        pack === 'town-wall' && object.name === DOOR_MESH ? 'town-door' : pack,
        object.material.map,
        palette,
      )
    }
  })
  painted.add(scene)
  return scene
}
