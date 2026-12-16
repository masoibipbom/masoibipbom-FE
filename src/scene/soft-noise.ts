import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
  RepeatWrapping,
} from 'three'
import { seededRandom } from './layout'

const SEED = 20261223
const SIZE = 128
const COARSEST_CELLS = 4
const OCTAVES = 4

function smooth(value: number): number {
  return value * value * (3 - 2 * value)
}

function wrapped(values: ArrayLike<number>, size: number, column: number, row: number): number {
  const x = ((column % size) + size) % size
  const y = ((row % size) + size) % size
  return values[y * size + x] ?? 0
}

function blended(
  values: ArrayLike<number>,
  size: number,
  x: number,
  y: number,
  ease: (value: number) => number,
): number {
  const column = Math.floor(x)
  const row = Math.floor(y)
  const shareX = ease(x - column)
  const shareY = ease(y - row)
  const top =
    wrapped(values, size, column, row) * (1 - shareX) +
    wrapped(values, size, column + 1, row) * shareX
  const bottom =
    wrapped(values, size, column, row + 1) * (1 - shareX) +
    wrapped(values, size, column + 1, row + 1) * shareX
  return top * (1 - shareY) + bottom * shareY
}

export function softNoise(seed: number, size: number): Uint8Array<ArrayBuffer> {
  const random = seededRandom(seed)
  const total = new Float32Array(size * size)
  for (let octave = 0; octave < OCTAVES; octave += 1) {
    const cells = COARSEST_CELLS * 2 ** octave
    const grid = Array.from({ length: cells * cells }, () => random())
    for (let index = 0; index < total.length; index += 1) {
      const x = ((index % size) / size) * cells
      const y = (Math.floor(index / size) / size) * cells
      total[index] = (total[index] ?? 0) + blended(grid, cells, x, y, smooth) / 2 ** octave
    }
  }
  let low = Infinity
  let high = -Infinity
  for (const value of total) {
    low = Math.min(low, value)
    high = Math.max(high, value)
  }
  return Uint8Array.from(total, (value) => Math.round(((value - low) / (high - low)) * 255))
}

const shared: { pixels?: Uint8Array<ArrayBuffer>; texture?: DataTexture } = {}

function noisePixels(): Uint8Array<ArrayBuffer> {
  shared.pixels ??= softNoise(SEED, SIZE)
  return shared.pixels
}

export function noiseAt(u: number, v: number): number {
  return blended(noisePixels(), SIZE, u * SIZE - 0.5, v * SIZE - 0.5, (value) => value) / 255
}

export function noiseTexture(): DataTexture {
  if (!shared.texture) {
    const texture = new DataTexture(noisePixels(), SIZE, SIZE, RedFormat)
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
    texture.magFilter = LinearFilter
    texture.minFilter = LinearMipmapLinearFilter
    texture.generateMipmaps = true
    texture.needsUpdate = true
    shared.texture = texture
  }
  return shared.texture
}
