import { CanvasTexture, Color, RepeatWrapping } from 'three'
import { groundScatter, seededRandom, type Scatter } from './layout'
import { mixedHex, type Palette } from './palette'
import { noiseAt, noiseTexture } from './soft-noise'
import type { ShaderHooks } from './torch-glow'

export const CLEARING_RADIUS = 4.2
const MOSS_PATCH = 24
const MOSS_DETAIL = 7
const MOSS_FROM = 0.5
const MOSS_FULL = 0.64
const LUSH = 0.17
const LUSH_FADES = 9
const LUSH_ENDS = 13
const TURF_SIZE = 256
const TURF_BLADES = 1500
const TURF_SEED = 20261225
const TURF_TILE = 2.6
const CLUMP_SEED = 20261226
const CLUMP_TRIES = 1300
const CLUMP_MOSS = 0.55
const CLUMP_RADIUS = 20
const LEAF_SEED = 20261227
const LEAVES = 420
const LEAF_RADIUS = 18

function rampUp(from: number, to: number, value: number): number {
  const share = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return share * share * (3 - 2 * share)
}

export function mossiness(x: number, z: number): number {
  const broad = noiseAt(x / MOSS_PATCH, z / MOSS_PATCH)
  const fine = noiseAt(x / MOSS_DETAIL, z / MOSS_DETAIL)
  const away = Math.hypot(x, z)
  const open = rampUp(CLEARING_RADIUS, CLEARING_RADIUS + 1.6, away)
  const lush = LUSH * (1 - rampUp(LUSH_FADES, LUSH_ENDS, away))
  return rampUp(MOSS_FROM, MOSS_FULL, broad * 0.68 + fine * 0.32 + lush) * open
}

export function mossClumps(): Scatter[] {
  return groundScatter(CLUMP_SEED, CLUMP_TRIES, CLEARING_RADIUS, CLUMP_RADIUS).filter(
    ({ x, z }) => mossiness(x, z) > CLUMP_MOSS,
  )
}

export function fallenLeaves(): Scatter[] {
  return groundScatter(LEAF_SEED, LEAVES, CLEARING_RADIUS - 0.4, LEAF_RADIUS)
}

export function turfTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = TURF_SIZE
  canvas.height = TURF_SIZE
  const context = canvas.getContext('2d')
  if (context) {
    const random = seededRandom(TURF_SEED)
    context.fillStyle = 'rgb(72 72 72)'
    context.fillRect(0, 0, TURF_SIZE, TURF_SIZE)
    context.lineCap = 'round'
    for (let index = 0; index < TURF_BLADES; index += 1) {
      const x = random() * TURF_SIZE
      const y = random() * TURF_SIZE
      const length = 6 + random() * 11
      const lean = (random() - 0.5) * 9
      const level = Math.round(60 + (index / TURF_BLADES) * 80 + random() * 80)
      context.strokeStyle = `rgb(${level} ${level} ${level})`
      context.lineWidth = 1.4 + random() * 1.6
      for (const shiftX of [-TURF_SIZE, 0, TURF_SIZE]) {
        for (const shiftY of [-TURF_SIZE, 0, TURF_SIZE]) {
          context.beginPath()
          context.moveTo(x + shiftX, y + shiftY)
          context.lineTo(x + shiftX + lean, y + shiftY - length)
          context.stroke()
        }
      }
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.anisotropy = 4
  return texture
}

const COVER = `
#include <map_fragment>
{
  float broad = texture2D(uNoise, vSoil / ${MOSS_PATCH.toFixed(1)}).r;
  float fine = texture2D(uNoise, vSoil / ${MOSS_DETAIL.toFixed(1)}).r;
  float grain = texture2D(uNoise, vSoil / 2.3 + 0.21).r;
  float turf = texture2D(uTurf, vSoil / ${TURF_TILE.toFixed(1)}).r;
  float away = length(vSoil);
  float open = smoothstep(${CLEARING_RADIUS.toFixed(1)}, ${(CLEARING_RADIUS + 1.6).toFixed(1)}, away + (fine - 0.5) * 1.2);
  float cover = broad * 0.68 + fine * 0.32 + (grain - 0.5) * 0.08 + (turf - 0.35) * 0.08
    + ${LUSH.toFixed(2)} * (1.0 - smoothstep(${LUSH_FADES.toFixed(1)}, ${LUSH_ENDS.toFixed(1)}, away));
  float moss = smoothstep(${MOSS_FROM.toFixed(2)}, ${MOSS_FULL.toFixed(2)}, cover) * open;
  float straw = smoothstep(0.56, 0.7, texture2D(uNoise, vSoil / 19.0 + 0.53).r * 0.7 + fine * 0.3
    + (turf - 0.35) * 0.1) * open * (1.0 - moss);
  float worn = (1.0 - smoothstep(1.6, ${(CLEARING_RADIUS + 0.4).toFixed(1)}, away + (fine - 0.5) * 1.6)) * (0.6 + grain * 0.5);
  float ash = 1.0 - smoothstep(0.55, 1.45, away + (grain - 0.5) * 0.7);
  diffuseColor.rgb *= 0.84 + grain * 0.3;
  diffuseColor.rgb = mix(diffuseColor.rgb, uWorn * (0.82 + grain * 0.36), worn * 0.55);
  diffuseColor.rgb = mix(diffuseColor.rgb, uMoss * (0.4 + turf * 1.5), moss * 0.88);
  diffuseColor.rgb = mix(diffuseColor.rgb, uStraw * (0.45 + turf * 1.4), straw * 0.48);
  diffuseColor.rgb = mix(diffuseColor.rgb, uAsh * (0.7 + grain * 0.6), ash * 0.8);
}
`

export function soilCoverHooks(palette: Palette, turf: CanvasTexture): ShaderHooks {
  const uniforms = {
    uNoise: { value: noiseTexture() },
    uTurf: { value: turf },
    uMoss: { value: new Color(mixedHex(palette, 'moss', 'stone-dark', 0.3)) },
    uStraw: { value: new Color(mixedHex(palette, 'sunrise', 'wood', 0.72)) },
    uWorn: { value: new Color(mixedHex(palette, 'wood', 'dawn', 0.16)) },
    uAsh: { value: new Color(mixedHex(palette, 'stone-dark', 'mist', 0.12)) },
  }
  return {
    onBeforeCompile: (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vSoil;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvSoil = (modelMatrix * vec4(position, 1.0)).xz;',
        )
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec2 vSoil;
          uniform sampler2D uNoise;
          uniform sampler2D uTurf;
          uniform vec3 uMoss;
          uniform vec3 uStraw;
          uniform vec3 uWorn;
          uniform vec3 uAsh;`,
        )
        .replace('#include <map_fragment>', COVER)
    },
    customProgramCacheKey: () => 'soil-cover',
  }
}
