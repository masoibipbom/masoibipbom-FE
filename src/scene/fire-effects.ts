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
import { mixedHex, type Palette } from './palette'
import { noiseTexture } from './soft-noise'
import { mergePainted } from './vertex-paint'
import { WIND_X, WIND_Z } from './wind'

const FIRE_SEED = 20261224
const FLAME_WIDTH = 1.7
const FLAME_HEIGHT = 1.8
const FLAME_BASE = 0.1
const EDGE_GLOW = 2.4
const BODY_GLOW = 2.8
const CORE_GLOW = 4.5
const EMBER_COUNT = 34
const EMBER_GLOW = 5
const COAL_COUNT = 16
const COAL_GLOW = 1.7
const COAL_DAY_SHARE = 0.45
const SMOKE_PUFFS = 7
const DAY_SMOKE = 0.2
const NIGHT_SMOKE = 0.1
const FLAME_ORDER = 3
const SMOKE_ORDER = 4

const FACE_CAMERA = `
vec3 sideways = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 upwards = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
`

const FLAME_VERTEX = `
uniform float uSize;
varying vec2 vFlame;
void main() {
  vFlame = uv;
  ${FACE_CAMERA}
  vec3 tall = normalize(mix(vec3(0.0, 1.0, 0.0), upwards, 0.5));
  vec3 point = modelMatrix[3].xyz + (sideways * position.x + tall * position.y) * uSize;
  gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.0);
}
`

const FLAME_FRAGMENT = `
uniform float uTime;
uniform float uGlow;
uniform sampler2D uNoise;
uniform vec3 uEdge;
uniform vec3 uBody;
uniform vec3 uCore;
varying vec2 vFlame;
void main() {
  vec2 spot = vec2(vFlame.x * 2.0 - 1.0, vFlame.y);
  float slow = texture2D(uNoise, vec2(spot.x * 0.16, spot.y * 0.2 - uTime * 0.17)).r;
  float quick = texture2D(uNoise, vec2(spot.x * 0.52 + 0.5, spot.y * 0.46 - uTime * 0.46)).r;
  float curl = (slow - 0.5) * 0.95 + (quick - 0.5) * 0.95;
  float across = abs(spot.x + curl * spot.y * 0.95);
  float reach = 0.58 + 0.3 * texture2D(uNoise, vec2(uTime * 0.21, 0.3)).r;
  float rise = spot.y / reach;
  float width = 0.54 * pow(max(0.0, 1.0 - rise), 0.75) * smoothstep(-0.12, 0.2, spot.y);
  float heat = width - across - max(0.0, quick - 0.28) * 0.75 * rise;
  float body = smoothstep(0.0, 0.025, heat);
  float middle = smoothstep(0.09, 0.125, heat);
  float core = smoothstep(0.23, 0.28, heat + (0.3 - spot.y) * 0.12);
  vec3 color = mix(mix(uEdge, uBody, middle), uCore, core) * uGlow;
  float alpha = body * mix(0.72, 1.0, middle) * smoothstep(0.0, 0.06, spot.y)
    * (1.0 - smoothstep(0.82, 0.96, spot.y)) * (1.0 - smoothstep(0.82, 0.98, abs(spot.x)));
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`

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

function createFlame(palette: Palette) {
  const geometry = new PlaneGeometry(FLAME_WIDTH, FLAME_HEIGHT).translate(0, FLAME_HEIGHT / 2, 0)
  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: 1 },
    uGlow: { value: 1 },
    uNoise: { value: noiseTexture() },
    uEdge: { value: new Color(mixedHex(palette, 'amber', 'wolf', 0.72)).multiplyScalar(EDGE_GLOW) },
    uBody: { value: new Color(mixedHex(palette, 'amber', 'wolf', 0.36)).multiplyScalar(BODY_GLOW) },
    uCore: { value: new Color(palette.sunrise).multiplyScalar(CORE_GLOW) },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: FLAME_VERTEX,
    fragmentShader: FLAME_FRAGMENT,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
  const mesh = new Mesh(geometry, material)
  mesh.position.y = FLAME_BASE
  mesh.frustumCulled = false
  mesh.renderOrder = FLAME_ORDER
  return { mesh, uniforms, owned: [geometry, material] }
}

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
  const flame = createFlame(palette)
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
      flame.uniforms.uTime.value = time
      flame.uniforms.uSize.value = Math.cbrt(share)
      flame.uniforms.uGlow.value = Math.sqrt(share)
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
      for (const item of [...flame.owned, ...embers.owned, ...smoke.owned, ...coals.owned]) {
        item.dispose()
      }
    },
  }
}
