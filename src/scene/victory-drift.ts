import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  NormalBlending,
  Points,
  ShaderMaterial,
} from 'three'
import { seededRandom } from './layout'
import type { Palette, PaletteKey } from './palette'
import type { VictoryMood } from './victory-mood'

type Drift = {
  readonly colors: readonly [PaletteKey, PaletteKey, PaletteKey]
  readonly climb: number
  readonly sway: number
  readonly size: number
  readonly paper: boolean
}

export const DRIFTS: Readonly<Record<VictoryMood, Drift>> = {
  village: {
    colors: ['sunrise', 'daylight', 'amber'],
    climb: 0.35,
    sway: 0.5,
    size: 0.1,
    paper: false,
  },
  werewolves: {
    colors: ['wolf', 'amber', 'wolf'],
    climb: 0.9,
    sway: 0.4,
    size: 0.09,
    paper: false,
  },
  lovers: {
    colors: ['lovers', 'dawn', 'lovers'],
    climb: -0.45,
    sway: 0.9,
    size: 0.17,
    paper: true,
  },
  fool: {
    colors: ['amber', 'lovers', 'night-mid'],
    climb: -0.8,
    sway: 0.7,
    size: 0.16,
    paper: true,
  },
  piper: {
    colors: ['sunrise', 'moonlight', 'sunrise'],
    climb: 0.25,
    sway: 1.5,
    size: 0.1,
    paper: false,
  },
  headhunter: {
    colors: ['amber', 'sunrise', 'mist'],
    climb: -0.3,
    sway: 0.3,
    size: 0.07,
    paper: false,
  },
  none: { colors: ['mist', 'stone', 'mist'], climb: -0.28, sway: 0.6, size: 0.09, paper: true },
}

const COUNT = 150
const SEED = 20261217
const RADIUS = 9
const CEILING = 6
const NEAR_HIDDEN = 3
const NEAR_CLEAR = 5

const VERTEX = `
attribute vec4 seed;
uniform float uTime;
uniform float uClimb;
uniform float uSway;
uniform float uSize;
uniform float uPixels;
uniform vec3 uColors[3];
varying vec3 vTint;
varying float vTurn;
varying float vFade;

void main() {
  float pace = 0.7 + seed.x * 0.6;
  float level = mod(seed.y * ${CEILING.toFixed(1)} + uTime * uClimb * pace, ${CEILING.toFixed(1)});
  float phase = seed.z * 6.2831;
  vec3 placed = position;
  placed.y = level;
  placed.x += sin(uTime * 0.6 * pace + phase) * uSway;
  placed.z += cos(uTime * 0.5 * pace + phase * 1.7) * uSway;
  vTint = seed.w < 0.34 ? uColors[0] : (seed.w < 0.67 ? uColors[1] : uColors[2]);
  vTurn = uTime * (1.2 + seed.x * 2.0) + phase;
  vFade = smoothstep(0.0, 0.5, level) * (1.0 - smoothstep(${(CEILING - 1.4).toFixed(1)}, ${CEILING.toFixed(1)}, level));
  vec4 seen = viewMatrix * vec4(placed, 1.0);
  gl_Position = projectionMatrix * seen;
  float near = smoothstep(${NEAR_HIDDEN.toFixed(1)}, ${NEAR_CLEAR.toFixed(1)}, -seen.z);
  vFade *= near;
  gl_PointSize = near > 0.0 ? uSize * (0.7 + seed.x * 0.7) * uPixels / -seen.z : 0.0;
}
`

const FRAGMENT = `
uniform float uOpacity;
uniform float uPaper;
varying vec3 vTint;
varying float vTurn;
varying float vFade;

void main() {
  vec2 spot = gl_PointCoord - 0.5;
  float spin = vTurn * 0.6;
  vec2 turned = vec2(spot.x * cos(spin) - spot.y * sin(spin), spot.x * sin(spin) + spot.y * cos(spin));
  float flip = 0.25 + 0.75 * abs(sin(vTurn));
  float paper = 1.0 - smoothstep(0.8, 1.0, length(vec2(turned.x / 0.46, turned.y / (0.3 * flip))));
  float spark = 1.0 - smoothstep(0.05, 0.5, length(spot));
  float shape = mix(spark, paper, uPaper);
  float shade = mix(1.5, 0.75 + 0.35 * flip, uPaper);
  gl_FragColor = vec4(vTint * shade, shape * vFade * uOpacity);
}
`

export type VictoryDrift = {
  readonly root: Points
  readonly dress: (mood: VictoryMood) => void
  readonly blow: (time: number, share: number, pixelsPerUnit: number) => void
  readonly dispose: () => void
}

export function createVictoryDrift(palette: Palette): VictoryDrift {
  const random = seededRandom(SEED)
  const positions: number[] = []
  const seeds: number[] = []
  for (let index = 0; index < COUNT; index += 1) {
    const angle = random() * Math.PI * 2
    const radius = Math.sqrt(random()) * RADIUS
    positions.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
    seeds.push(random(), random(), random(), random())
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('seed', new Float32BufferAttribute(seeds, 4))
  const colors = [new Color(), new Color(), new Color()] as const
  const uniforms = {
    uTime: { value: 0 },
    uClimb: { value: 0 },
    uSway: { value: 0 },
    uSize: { value: 0 },
    uPixels: { value: 1 },
    uPaper: { value: 0 },
    uOpacity: { value: 0 },
    uColors: { value: colors },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
  })
  const root = new Points(geometry, material)
  root.frustumCulled = false
  root.visible = false
  return {
    root,
    dress: (mood) => {
      const drift = DRIFTS[mood]
      colors.forEach((color, index) => color.set(palette[drift.colors[index] ?? drift.colors[0]]))
      uniforms.uClimb.value = drift.climb
      uniforms.uSway.value = drift.sway
      uniforms.uSize.value = drift.size
      uniforms.uPaper.value = drift.paper ? 1 : 0
      material.blending = drift.paper ? NormalBlending : AdditiveBlending
    },
    blow: (time, share, pixelsPerUnit) => {
      root.visible = share > 0
      uniforms.uTime.value = time
      uniforms.uOpacity.value = share
      uniforms.uPixels.value = pixelsPerUnit
    },
    dispose: () => {
      geometry.dispose()
      material.dispose()
    },
  }
}
