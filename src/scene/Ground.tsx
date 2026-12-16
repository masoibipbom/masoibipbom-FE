import { useEffect, useMemo } from 'react'
import {
  Float32BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import { cobbles } from './cobblestone'
import { seededRandom } from './layout'
import { mixedHex, type Palette } from './palette'
import { soilCoverHooks, turfTexture } from './soil-cover'
import { allRoads, roadRibbon } from './village-path'
import { VILLAGE_ROADS } from './village-plan'

const GROUND_RADIUS = 60
const SOIL_SEED = 41
const SOIL_TEXTURE = 512
const SOIL_REPEAT = 16
const SOIL_BLOTCHES = 320
const SOIL_PEBBLES = 90
const STONE_SEED = 20261216
const STONE_TEXTURE = 512
const STONE_TILE = 2.4
const EDGE_WIDTH = 128
const EDGE_LENGTH = 256
const EDGE_BITES = 26
const PATH_Y = 0.02
const ANISOTROPY = 4

type Draw = (context: CanvasRenderingContext2D) => void

function paintedTexture(width: number, height: number, draw: Draw): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (context) {
    draw(context)
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.anisotropy = ANISOTROPY
  return texture
}

function soilTexture(palette: Palette): CanvasTexture {
  const texture = paintedTexture(SOIL_TEXTURE, SOIL_TEXTURE, (context) => {
    const random = seededRandom(SOIL_SEED)
    const tones = [
      mixedHex(palette, 'wood', 'stone-dark', 0.65),
      mixedHex(palette, 'wood', 'moss-deep', 0.6),
      mixedHex(palette, 'wood', 'mist', 0.12),
    ]
    const spot = (radiusX: number, radiusY: number) => {
      const x = random() * SOIL_TEXTURE
      const y = random() * SOIL_TEXTURE
      const turn = random() * Math.PI
      for (const shiftX of [-SOIL_TEXTURE, 0, SOIL_TEXTURE]) {
        for (const shiftY of [-SOIL_TEXTURE, 0, SOIL_TEXTURE]) {
          context.beginPath()
          context.ellipse(x + shiftX, y + shiftY, radiusX, radiusY, turn, 0, Math.PI * 2)
          context.fill()
        }
      }
    }
    context.fillStyle = mixedHex(palette, 'wood', 'stone-dark', 0.3)
    context.fillRect(0, 0, SOIL_TEXTURE, SOIL_TEXTURE)
    context.globalAlpha = 0.09
    for (let index = 0; index < SOIL_BLOTCHES; index += 1) {
      context.fillStyle = tones[index % tones.length] ?? palette.wood
      spot(8 + random() * 34, 6 + random() * 18)
    }
    context.globalAlpha = 0.5
    for (let index = 0; index < SOIL_PEBBLES; index += 1) {
      context.fillStyle = mixedHex(palette, 'stone', 'wood', 0.3 + random() * 0.5)
      spot(1.5 + random() * 3, 1.5 + random() * 2)
    }
  })
  texture.colorSpace = SRGBColorSpace
  texture.repeat.set(SOIL_REPEAT, SOIL_REPEAT)
  return texture
}

function cobbleTexture(palette: Palette): CanvasTexture {
  const texture = paintedTexture(STONE_TEXTURE, STONE_TEXTURE, (context) => {
    context.fillStyle = mixedHex(palette, 'stone-dark', 'night', 0.4)
    context.fillRect(0, 0, STONE_TEXTURE, STONE_TEXTURE)
    for (const stone of cobbles(STONE_SEED)) {
      const width = stone.width * STONE_TEXTURE
      const height = stone.height * STONE_TEXTURE
      const y = stone.y * STONE_TEXTURE
      const base = mixedHex(palette, 'stone-dark', 'stone', 0.45 + stone.tone * 0.5)
      const worn = mixedHex(palette, 'stone', 'mist', stone.tone * 0.35)
      for (const x of [stone.x * STONE_TEXTURE, (stone.x - 1) * STONE_TEXTURE]) {
        context.globalAlpha = 1
        context.fillStyle = base
        context.beginPath()
        context.roundRect(x, y, width, height, height * 0.4)
        context.fill()
        context.globalAlpha = 0.45
        context.fillStyle = worn
        context.beginPath()
        context.roundRect(
          x + width * 0.12,
          y + height * 0.1,
          width * 0.7,
          height * 0.5,
          height * 0.25,
        )
        context.fill()
      }
    }
  })
  texture.colorSpace = SRGBColorSpace
  return texture
}

function edgeTexture(): CanvasTexture {
  const texture = paintedTexture(EDGE_WIDTH, EDGE_LENGTH, (context) => {
    const random = seededRandom(STONE_SEED)
    const fade = context.createLinearGradient(0, 0, EDGE_WIDTH, 0)
    fade.addColorStop(0, 'black')
    fade.addColorStop(0.12, 'white')
    fade.addColorStop(0.88, 'white')
    fade.addColorStop(1, 'black')
    context.fillStyle = fade
    context.fillRect(0, 0, EDGE_WIDTH, EDGE_LENGTH)
    context.fillStyle = 'black'
    for (let index = 0; index < EDGE_BITES; index += 1) {
      const x = index % 2 === 0 ? 0 : EDGE_WIDTH
      const y = random() * EDGE_LENGTH
      const radius = 6 + random() * 12
      for (const shift of [-EDGE_LENGTH, 0, EDGE_LENGTH]) {
        context.beginPath()
        context.arc(x, y + shift, radius, 0, Math.PI * 2)
        context.fill()
      }
    }
  })
  texture.channel = 1
  return texture
}

function pathGeometry(): BufferGeometry {
  const ribbon = roadRibbon(allRoads(VILLAGE_ROADS), STONE_TILE)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(ribbon.positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(ribbon.stoneUv, 2))
  geometry.setAttribute('uv1', new Float32BufferAttribute(ribbon.edgeUv, 2))
  geometry.setIndex(ribbon.index)
  geometry.computeVertexNormals()
  return geometry
}

export function Ground({ palette }: { palette: Palette }) {
  const soil = useMemo(() => soilTexture(palette), [palette])
  const stone = useMemo(() => cobbleTexture(palette), [palette])
  const edge = useMemo(() => edgeTexture(), [])
  const turf = useMemo(() => turfTexture(), [])
  const cover = useMemo(() => soilCoverHooks(palette, turf), [palette, turf])
  const path = useMemo(() => pathGeometry(), [])

  useEffect(() => () => soil.dispose(), [soil])
  useEffect(() => () => stone.dispose(), [stone])
  useEffect(() => () => edge.dispose(), [edge])
  useEffect(() => () => path.dispose(), [path])
  useEffect(() => () => turf.dispose(), [turf])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[GROUND_RADIUS, 48]} />
        <meshStandardMaterial map={soil} {...cover} />
      </mesh>
      <mesh geometry={path} position={[0, PATH_Y, 0]} receiveShadow>
        <meshStandardMaterial map={stone} alphaMap={edge} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}
