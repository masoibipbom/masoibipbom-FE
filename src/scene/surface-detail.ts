import { CanvasTexture, type Material, RepeatWrapping, type Texture } from 'three'
import { seededRandom } from './layout'

export const LEAF_MARK = 250
export const ROOF_MARK = 243

const SIZE = 256
const ROOF_ROWS = 4
const ROOF_COLUMNS = 4
const LEAF_COUNT = 420
const ROOF_SEED = 20261220
const LEAF_SEED = 20261221

function grey(value: number): string {
  const level = Math.round(Math.min(1, Math.max(0, value)) * 255)
  return `rgb(${level} ${level} ${level})`
}

function tile(draw: (context: CanvasRenderingContext2D) => void): Texture {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext('2d')
  if (context) {
    draw(context)
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.anisotropy = 4
  return texture
}

function drawShingles(context: CanvasRenderingContext2D): void {
  const random = seededRandom(ROOF_SEED)
  const width = SIZE / ROOF_COLUMNS
  const height = SIZE / ROOF_ROWS
  context.fillStyle = grey(0.18)
  context.fillRect(0, 0, SIZE, SIZE)
  for (let row = ROOF_ROWS; row >= -1; row -= 1) {
    const tones = Array.from({ length: ROOF_COLUMNS }, () => ({
      tone: 0.42 + random() * 0.24,
      drop: random() * height * 0.14,
    }))
    for (let column = -1; column <= ROOF_COLUMNS; column += 1) {
      const { tone, drop } = tones[(column + ROOF_COLUMNS) % ROOF_COLUMNS] ?? { tone: 0.5, drop: 0 }
      const x = (column + (Math.abs(row) % 2) / 2) * width
      const y = row * height
      const bottom = y + height * 1.06 + drop
      const gradient = context.createLinearGradient(0, y, 0, bottom)
      gradient.addColorStop(0, grey(tone * 0.45))
      gradient.addColorStop(0.35, grey(tone))
      gradient.addColorStop(0.9, grey(tone * 1.2))
      gradient.addColorStop(1, grey(tone * 1.45))
      context.fillStyle = gradient
      context.beginPath()
      context.moveTo(x + 2, y)
      context.lineTo(x + width - 2, y)
      context.lineTo(x + width - 2, bottom - height * 0.22)
      context.quadraticCurveTo(x + width / 2, bottom + height * 0.12, x + 2, bottom - height * 0.22)
      context.closePath()
      context.shadowColor = 'black'
      context.shadowBlur = 8
      context.shadowOffsetY = 5
      context.fill()
    }
  }
}

function drawLeaves(context: CanvasRenderingContext2D): void {
  const random = seededRandom(LEAF_SEED)
  context.fillStyle = grey(0.2)
  context.fillRect(0, 0, SIZE, SIZE)
  for (let index = 0; index < LEAF_COUNT; index += 1) {
    const x = random() * SIZE
    const y = random() * SIZE
    const turn = Math.PI / 2 + (random() - 0.5) * 2.2
    const length = 15 + random() * 9
    const width = length * 0.36
    const tone = 0.26 + (index / LEAF_COUNT) * 0.3 + random() * 0.18
    for (const shiftX of [-SIZE, 0, SIZE]) {
      for (const shiftY of [-SIZE, 0, SIZE]) {
        context.save()
        context.translate(x + shiftX, y + shiftY)
        context.rotate(turn)
        context.fillStyle = grey(tone)
        context.beginPath()
        context.moveTo(-length, 0)
        context.quadraticCurveTo(0, -width * 1.6, length, 0)
        context.quadraticCurveTo(0, width * 1.6, -length, 0)
        context.fill()
        context.strokeStyle = grey(tone * 0.6)
        context.lineWidth = 1.5
        context.beginPath()
        context.moveTo(-length, 0)
        context.lineTo(length, 0)
        context.stroke()
        context.restore()
      }
    }
  }
}

const tiles: { roof?: Texture; leaf?: Texture } = {}

function roofTile(): Texture {
  tiles.roof ??= tile(drawShingles)
  return tiles.roof
}

function leafTile(): Texture {
  tiles.leaf ??= tile(drawLeaves)
  return tiles.leaf
}

export type DetailSource = 'marked-map' | 'marked-map-roof' | 'leaf' | 'roof-attribute'

const MASKS: Readonly<Record<DetailSource, string>> = {
  'marked-map': `
    float mark = diffuseColor.a * 255.0;
    float isRoof = 1.0 - step(${((LEAF_MARK + ROOF_MARK) / 2).toFixed(1)}, mark);
    float isLeaf = (1.0 - isRoof) * (1.0 - step(${((LEAF_MARK + 255) / 2).toFixed(1)}, mark));`,
  'marked-map-roof': `
    float isRoof = 1.0 - step(${((LEAF_MARK + 255) / 2).toFixed(1)}, diffuseColor.a * 255.0);
    float isLeaf = 0.0;`,
  leaf: `
    float isRoof = 0.0;
    float isLeaf = 1.0;`,
  'roof-attribute': `
    float isRoof = step(0.5, vRoof);
    float isLeaf = 0.0;`,
}

export type DetailScale = { readonly roof: number; readonly leaf: number }

type DetailHooks = Pick<Material, 'onBeforeCompile' | 'customProgramCacheKey'>

export function surfaceDetail(source: DetailSource, scale: DetailScale): DetailHooks {
  const usesAttribute = source === 'roof-attribute'
  return {
    onBeforeCompile: (shader) => {
      Object.assign(shader.uniforms, {
        uRoofTile: { value: roofTile() },
        uLeafTile: { value: leafTile() },
        uDetailScale: { value: [scale.roof, scale.leaf] },
      })
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vDetail;
          ${usesAttribute ? 'attribute float roof;\nvarying float vRoof;' : ''}`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vDetail = position;
          ${usesAttribute ? 'vRoof = roof;' : ''}`,
        )
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vDetail;
          ${usesAttribute ? 'varying float vRoof;' : ''}
          uniform sampler2D uRoofTile;
          uniform sampler2D uLeafTile;
          uniform vec2 uDetailScale;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            ${MASKS[source]}
            vec3 face = normalize(cross(dFdx(vDetail), dFdy(vDetail)));
            vec3 sideways = normalize(cross(vec3(0.0, 1.0, 0.0), face) + vec3(0.0001, 0.0, 0.0));
            vec3 upslope = cross(face, sideways);
            vec2 spot = vec2(dot(vDetail, sideways), dot(vDetail, upslope));
            float shingles = texture2D(uRoofTile, spot * uDetailScale.x).r;
            float leaves = texture2D(uLeafTile, spot * uDetailScale.y).r;
            diffuseColor.rgb *= mix(1.0, 0.25 + shingles * 1.7, isRoof);
            diffuseColor.rgb *= mix(1.0, 0.1 + leaves * 2.1, isLeaf);
          }`,
        )
    },
    customProgramCacheKey: () => `surface-detail-${source}`,
  }
}
