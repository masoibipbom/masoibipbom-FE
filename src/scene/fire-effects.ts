import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  DodecahedronGeometry,
  Float32BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Points,
  ShaderMaterial,
} from 'three'
import { seededRandom } from './layout'
import { createFlame, FACE_CAMERA } from './flame'
import { mixedHex, type Palette } from './palette'
import { noiseTexture } from './soft-noise'
import { mergePainted } from './vertex-paint'
import { WIND_X, WIND_Z } from './wind'

const FIRE_SEED = 20261224
const FLAME_WIDTH = 1.7
const FLAME_HEIGHT = 1.8
const FLAME_BASE = 0.1
const EMBER_COUNT = 34
const EMBER_GLOW = 5
const COAL_COUNT = 16
const COAL_GLOW = 1.7
const COAL_DAY_SHARE = 0.45
const SMOKE_PUFFS = 7
const DAY_SMOKE = 0.2
const NIGHT_SMOKE = 0.1
const SMOKE_ORDER = 4

const EMBER_VERTEX = `
attribute vec4 seed;
uniform float uTime;
uniform float uShare;
uniform float uPixel;
varying float vLife;
void main() {
  float life = fract(uTime * mix(0.22, 0.42, seed.x) + seed.y);
  float turn = seed.z * 6.2832;
  float swirl = uTime * mix(1.2, 2.6, seed.w) + turn;
  float spread = 0.22 + life * 0.45;
  vec3 point = vec3(
    cos(turn) * 0.2 + sin(swirl) * 0.16 * spread * 2.0 + ${WIND_X.toFixed(2)} * life * life * 0.9,
    0.35 + life * mix(1.5, 3.1, seed.x),
    sin(turn) * 0.2 + cos(swirl * 0.8) * 0.16 * spread * 2.0 + ${WIND_Z.toFixed(2)} * life * life * 0.9
  );
  vLife = life;
  vec4 eye = viewMatrix * modelMatrix * vec4(point, 1.0);
  gl_Position = projectionMatrix * eye;
  float alive = step(seed.w, uShare) * (1.0 - life);
  gl_PointSize = uPixel * mix(0.028, 0.055, seed.z) * alive / max(0.1, -eye.z);
  if (alive <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`

const EMBER_FRAGMENT = `
uniform vec3 uHot;
uniform vec3 uCool;
varying float vLife;
void main() {
  float edge = 1.0 - smoothstep(0.3, 0.5, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(mix(uHot, uCool, vLife), edge * (1.0 - vLife * vLife));
  #include <colorspace_fragment>
}
`

const SMOKE_VERTEX = `
attribute float phase;
uniform float uTime;
varying vec2 vPuff;
varying float vLife;
varying float vPhase;
void main() {
  vPuff = uv;
  vPhase = phase;
  float life = fract(uTime * 0.1 + phase);
  vLife = life;
  ${FACE_CAMERA}
  float size = mix(0.35, 1.5, life);
  vec3 middle = vec3(
    ${WIND_X.toFixed(2)} * life * life * 1.6 + sin(phase * 31.0 + uTime * 0.5) * 0.14 * life,
    0.9 + life * 3.2,
    ${WIND_Z.toFixed(2)} * life * life * 1.6 + cos(phase * 17.0 + uTime * 0.4) * 0.14 * life
  );
  vec3 point = modelMatrix[3].xyz + middle + (sideways * position.x + upwards * position.y) * size;
  gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.0);
}
`

const SMOKE_FRAGMENT = `
uniform float uTime;
uniform float uOpacity;
uniform float uWarmth;
uniform sampler2D uNoise;
uniform vec3 uColor;
uniform vec3 uLit;
varying vec2 vPuff;
varying float vLife;
varying float vPhase;
void main() {
  float round = 1.0 - smoothstep(0.1, 0.5, length(vPuff - 0.5));
  float wisp = texture2D(uNoise, vPuff * 0.34 + vec2(vPhase * 3.0, vPhase * 5.0 - uTime * 0.03)).r;
  float alpha = round * smoothstep(0.25, 0.75, wisp) * smoothstep(0.0, 0.18, vLife)
    * (1.0 - smoothstep(0.45, 1.0, vLife)) * uOpacity;
  gl_FragColor = vec4(mix(uColor, uLit, uWarmth * (1.0 - smoothstep(0.0, 0.5, vLife))), alpha);
  #include <colorspace_fragment>
}
`

function createEmbers(palette: Palette) {
  const random = seededRandom(FIRE_SEED)
  const geometry = new BufferGeometry()
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(new Float32Array(EMBER_COUNT * 3), 3),
  )
  geometry.setAttribute(
    'seed',
    new Float32BufferAttribute(
      Array.from({ length: EMBER_COUNT * 4 }, () => random()),
      4,
    ),
  )
  const uniforms = {
    uTime: { value: 0 },
    uShare: { value: 1 },
    uPixel: { value: 1 },
    uHot: { value: new Color(palette.sunrise).multiplyScalar(EMBER_GLOW) },
    uCool: { value: new Color(mixedHex(palette, 'amber', 'wolf', 0.5)).multiplyScalar(EMBER_GLOW) },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: EMBER_VERTEX,
    fragmentShader: EMBER_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
  })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  points.renderOrder = SMOKE_ORDER
  return { points, uniforms, owned: [geometry, material] }
}

function createSmoke(palette: Palette) {
  const geometry = new PlaneGeometry(1, 1)
  const phases = Float32Array.from({ length: SMOKE_PUFFS }, (_, index) => index / SMOKE_PUFFS)
  geometry.setAttribute('phase', new InstancedBufferAttribute(phases, 1))
  const uniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uWarmth: { value: 0 },
    uNoise: { value: noiseTexture() },
    uColor: { value: new Color() },
    uLit: { value: new Color(mixedHex(palette, 'wood', 'amber', 0.35)) },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: SMOKE_VERTEX,
    fragmentShader: SMOKE_FRAGMENT,
    transparent: true,
    depthWrite: false,
  })
  const mesh = new InstancedMesh(geometry, material, SMOKE_PUFFS)
  mesh.frustumCulled = false
  mesh.renderOrder = SMOKE_ORDER
  return { mesh, uniforms, owned: [geometry, material, mesh] }
}

function createCoals(palette: Palette) {
  const random = seededRandom(FIRE_SEED + 1)
  const geometry = mergePainted(
    Array.from({ length: COAL_COUNT }, () => {
      const angle = random() * Math.PI * 2
      const radius = Math.sqrt(random()) * 0.42
      const size = 0.05 + random() * 0.05
      return {
        geometry: new DodecahedronGeometry(size, 0)
          .rotateX(random() * Math.PI)
          .translate(Math.cos(angle) * radius, size * 0.6, Math.sin(angle) * radius),
        color: new Color(mixedHex(palette, 'amber', 'wolf', 0.15 + random() * 0.4)),
      }
    }),
  )
  const material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  return { mesh: new Mesh(geometry, material), material, owned: [geometry, material] }
}

export type FireMoment = {
  readonly time: number
  readonly share: number
  readonly nightness: number
  readonly pixelsPerUnit: number
}

export type FireEffects = {
  readonly root: Group
  readonly burn: (moment: FireMoment) => void
  readonly dispose: () => void
}

export function createFireEffects(palette: Palette): FireEffects {
  const flame = createFlame(palette, { width: FLAME_WIDTH, height: FLAME_HEIGHT })
  flame.mesh.position.y = FLAME_BASE
  const embers = createEmbers(palette)
  const smoke = createSmoke(palette)
  const coals = createCoals(palette)
  const daySmoke = new Color(mixedHex(palette, 'mist', 'moonlight', 0.4))
  const nightSmoke = new Color(mixedHex(palette, 'stone-dark', 'mist', 0.15))
  const root = new Group()
  root.add(coals.mesh, flame.mesh, smoke.mesh, embers.points)
  return {
    root,
    burn: ({ time, share, nightness, pixelsPerUnit }) => {
      flame.burn(time, Math.cbrt(share), Math.sqrt(share))
      embers.uniforms.uTime.value = time
      embers.uniforms.uShare.value = share
      embers.uniforms.uPixel.value = pixelsPerUnit
      smoke.uniforms.uTime.value = time
      smoke.uniforms.uWarmth.value = nightness
      smoke.uniforms.uOpacity.value = DAY_SMOKE + (NIGHT_SMOKE - DAY_SMOKE) * nightness
      smoke.uniforms.uColor.value.copy(daySmoke).lerp(nightSmoke, nightness)
      const breath = 0.8 + 0.2 * Math.sin(time * 1.3)
      const heat = COAL_DAY_SHARE + (1 - COAL_DAY_SHARE) * share
      coals.material.color.setScalar(COAL_GLOW * heat * breath)
    },
    dispose: () => {
      flame.dispose()
      for (const item of [...embers.owned, ...smoke.owned, ...coals.owned]) {
        item.dispose()
      }
    },
  }
}
