import { CLOAK_BOTTOM } from './cloak'
import { noiseTexture } from './soft-noise'
import type { ShaderHooks } from './torch-glow'
import { windClock } from './wind'

const STRIDE_EASE = 4

export type Stride = { value: number }

export function easeStride(stride: Stride, walking: boolean, deltaSecs: number): void {
  stride.value += ((walking ? 1 : 0) - stride.value) * Math.min(1, deltaSecs * STRIDE_EASE)
}

export function clothFlow(stride: Stride): ShaderHooks {
  return {
    onBeforeCompile: (shader) => {
      Object.assign(shader.uniforms, {
        uWind: windClock,
        uStride: stride,
        uNoise: { value: noiseTexture() },
      })
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform float uWind;\nuniform float uStride;\nvarying vec3 vCloth;',
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vCloth = position;
          {
            float low = smoothstep(0.16, ${CLOAK_BOTTOM.toFixed(2)}, position.y);
            float tip = smoothstep(0.58, 0.74, position.y);
            float around = atan(position.x, position.z);
            float ripple = sin(uWind * 4.3 + around * 3.0) * (0.02 + 0.05 * uStride);
            transformed.xz *= 1.0 + ripple * low;
            transformed.z -= low * 0.045 * uStride * smoothstep(0.1, -0.2, position.z);
            transformed.x += sin(uWind * 5.2 + position.y * 5.0) * 0.018 * low * uStride;
            transformed.x += sin(uWind * 2.4) * 0.025 * tip;
            transformed.y += cos(uWind * 5.2) * 0.012 * tip * uStride;
          }`,
        )
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vCloth;\nuniform sampler2D uNoise;',
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float crease = texture2D(uNoise, vCloth.xz * 1.5 + vCloth.y * 0.12).r;
          float weave = texture2D(uNoise, vec2(vCloth.x + vCloth.z, vCloth.y) * 5.0).r;
          diffuseColor.rgb *= (0.8 + crease * 0.55) * (0.9 + weave * 0.25);
          diffuseColor.rgb *= mix(0.68, 1.0, smoothstep(${CLOAK_BOTTOM.toFixed(2)}, 0.02, vCloth.y + crease * 0.06));`,
        )
    },
    customProgramCacheKey: () => 'cloth-flow',
  }
}
