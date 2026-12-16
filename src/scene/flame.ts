import { Color, Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import { mixedHex, type Palette } from './palette'
import { noiseTexture } from './soft-noise'

const EDGE_GLOW = 2.4
const BODY_GLOW = 2.8
const CORE_GLOW = 4.5
const FLAME_ORDER = 3

export const FACE_CAMERA = `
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
  float size = uSize * length(modelMatrix[1].xyz);
  vec3 point = modelMatrix[3].xyz + (sideways * position.x + tall * position.y) * size;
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

export type FlameSize = { readonly width: number; readonly height: number }

export type Flame = {
  readonly mesh: Mesh
  readonly burn: (time: number, size: number, glow: number) => void
  readonly dispose: () => void
}

export function createFlame(palette: Palette, { width, height }: FlameSize): Flame {
  const geometry = new PlaneGeometry(width, height).translate(0, height / 2, 0)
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
  mesh.frustumCulled = false
  mesh.renderOrder = FLAME_ORDER
  return {
    mesh,
    burn: (time, size, glow) => {
      mesh.visible = size > 0
      uniforms.uTime.value = time
      uniforms.uSize.value = size
      uniforms.uGlow.value = glow
    },
    dispose: () => {
      geometry.dispose()
      material.dispose()
    },
  }
}
