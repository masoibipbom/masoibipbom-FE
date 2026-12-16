import {
  BufferAttribute,
  Color,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
} from 'three'
import { cellPattern } from './cell-pattern'
import { RIVER_BANK, RIVER_HALF_LENGTH, RIVER_HALF_WIDTH, riverCenterZ } from './forest-layout'
import type { Palette } from './palette'

const SEGMENTS = 96
const ACROSS = 2
const WATER_Y = 0.03
const BANK_Y = 0.015
const BANK_FADE = 0.45
const PATTERN_SEED = 20261219
const PATTERN_CELLS = 7
const PATTERN_SIZE = 128

function ribbon(halfWidth: number, y: number): PlaneGeometry {
  const geometry = new PlaneGeometry(RIVER_HALF_LENGTH * 2, halfWidth * 2, SEGMENTS, ACROSS)
  geometry.rotateX(-Math.PI / 2)
  const position = geometry.getAttribute('position')
  const along = new Float32Array(position.count * 2)
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index)
    const across = position.getZ(index)
    along.set([x, across], index * 2)
    position.setXYZ(index, x, y, across + riverCenterZ(x))
  }
  geometry.setAttribute('uv', new BufferAttribute(along, 2))
  return geometry
}

function rippleTexture(): DataTexture {
  const texture = new DataTexture(
    cellPattern(PATTERN_SEED, PATTERN_CELLS, PATTERN_SIZE),
    PATTERN_SIZE,
    PATTERN_SIZE,
    RedFormat,
  )
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

const SHARED_HEAD = `
#include <common>
varying vec2 vRiver;
uniform float uFlow;
uniform sampler2D uRipple;
`

const WATER_COLOR = `
#include <color_fragment>
float shore = ${RIVER_HALF_WIDTH.toFixed(2)} - abs(vRiver.y);
vec2 drift = vec2(-uFlow * 0.05, 0.0);
float warp = texture2D(uRipple, vRiver * 0.07 + drift * 0.6).r;
vec2 bent = vRiver + vec2(0.0, warp * 0.35);
float netA = texture2D(uRipple, bent * vec2(0.2, 0.3) + drift).r;
float netB = texture2D(uRipple, bent.yx * vec2(0.36, 0.25) + vec2(0.0, -uFlow * 0.075)).r;
float net = netA * netB;
diffuseColor.rgb = mix(uShallow, uDeep, smoothstep(0.0, 0.75, shore));
diffuseColor.rgb = mix(diffuseColor.rgb, uGlint, smoothstep(0.1, 0.6, net) * 0.24);
float lap = 0.09 + 0.1 * warp + 0.035 * sin(uFlow * 1.3 + vRiver.x * 1.7);
float foam = 1.0 - smoothstep(lap * 0.55, lap, shore);
float ring = smoothstep(0.05, 0.0, abs(shore - lap - 0.14)) * step(0.35, netA + warp);
diffuseColor.rgb = mix(diffuseColor.rgb, uFoam, clamp(foam * 0.5 + ring * 0.2, 0.0, 1.0));
`

const BANK_COLOR = `
#include <color_fragment>
float outward = abs(vRiver.y) - ${RIVER_HALF_WIDTH.toFixed(2)};
float crumble = texture2D(uRipple, vRiver * 0.11).r * 0.5 + texture2D(uRipple, vRiver * 0.34).r * 0.3;
diffuseColor.rgb = mix(uShallow, uDeep, smoothstep(0.0, 0.5, outward)) * (0.85 + crumble * 0.45);
diffuseColor.a = 1.0 - smoothstep(0.35, ${(RIVER_BANK + BANK_FADE).toFixed(2)}, outward + crumble * 0.5);
`

type Tones = {
  readonly shallow: Color
  readonly deep: Color
  readonly glint: Color
  readonly foam: Color
}

function riverMaterial(
  tones: Tones,
  ripple: DataTexture,
  flow: { value: number },
  color: string,
  key: string,
): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ roughness: 0.9 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uFlow: flow,
      uRipple: { value: ripple },
      uShallow: { value: tones.shallow },
      uDeep: { value: tones.deep },
      uGlint: { value: tones.glint },
      uFoam: { value: tones.foam },
    })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vRiver;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRiver = uv;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `${SHARED_HEAD}uniform vec3 uShallow;\nuniform vec3 uDeep;\nuniform vec3 uGlint;\nuniform vec3 uFoam;`,
      )
      .replace('#include <color_fragment>', color)
  }
  material.customProgramCacheKey = () => key
  return material
}

export type RiverSurface = {
  readonly water: PlaneGeometry
  readonly bank: PlaneGeometry
  readonly waterMaterial: MeshStandardMaterial
  readonly bankMaterial: MeshStandardMaterial
  readonly flow: (deltaSecs: number) => void
  readonly dispose: () => void
}

export function createRiverSurface(palette: Palette): RiverSurface {
  const tone = (from: keyof Palette, to: keyof Palette, share: number) =>
    new Color(palette[from]).lerp(new Color(palette[to]), share)
  const water = ribbon(RIVER_HALF_WIDTH, WATER_Y)
  const bank = ribbon(RIVER_HALF_WIDTH + RIVER_BANK + BANK_FADE, BANK_Y)
  const ripple = rippleTexture()
  const flow = { value: 0 }
  const waterMaterial = riverMaterial(
    {
      shallow: tone('moss-deep', 'mist', 0.3),
      deep: tone('night-mid', 'moss-deep', 0.3),
      glint: tone('mist', 'moonlight', 0.3),
      foam: tone('mist', 'moonlight', 0.35),
    },
    ripple,
    flow,
    WATER_COLOR,
    'river-water',
  )
  waterMaterial.roughness = 0.35
  const bankMaterial = riverMaterial(
    {
      shallow: tone('stone-dark', 'wood', 0.3),
      deep: tone('wood', 'moss-deep', 0.45),
      glint: tone('wood', 'mist', 0.2),
      foam: tone('wood', 'mist', 0.2),
    },
    ripple,
    flow,
    BANK_COLOR,
    'river-bank',
  )
  bankMaterial.transparent = true
  bankMaterial.depthWrite = false
  return {
    water,
    bank,
    waterMaterial,
    bankMaterial,
    flow: (deltaSecs) => {
      flow.value += Math.min(deltaSecs, 0.1)
    },
    dispose: () => {
      for (const item of [water, bank, ripple, waterMaterial, bankMaterial]) {
        item.dispose()
      }
    },
  }
}
