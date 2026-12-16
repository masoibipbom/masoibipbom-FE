import { Color, type Material, Vector3 } from 'three'

const MAX_REACH = 7
const FALLOFF = 0.3
const STRENGTH = 7

export type ShaderHooks = Pick<Material, 'onBeforeCompile' | 'customProgramCacheKey'>

export type TorchGlow = { readonly hooks: ShaderHooks; readonly shine: (share: number) => void }

export function createTorchGlow(
  spots: readonly (readonly [number, number, number])[],
  color: string,
): TorchGlow {
  const strength = { value: 0 }
  const uniforms = {
    uGlowSpots: { value: spots.map((spot) => new Vector3(...spot)) },
    uGlowColor: { value: new Color(color) },
    uGlowStrength: strength,
  }
  return {
    shine: (share) => {
      strength.value = STRENGTH * share
    },
    hooks: {
      onBeforeCompile: (shader) => {
        Object.assign(shader.uniforms, uniforms)
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vGlow;')
          .replace(
            '#include <project_vertex>',
            `#include <project_vertex>
            vec4 glowPoint = vec4(transformed, 1.0);
            #ifdef USE_INSTANCING
              glowPoint = instanceMatrix * glowPoint;
            #endif
            vGlow = (modelMatrix * glowPoint).xyz;`,
          )
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            varying vec3 vGlow;
            uniform vec3 uGlowSpots[${spots.length}];
            uniform vec3 uGlowColor;
            uniform float uGlowStrength;`,
          )
          .replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
            for (int index = 0; index < ${spots.length}; index++) {
              vec3 toTorch = uGlowSpots[index] - vGlow;
              float reach = length(toTorch);
              vec3 towards = normalize((viewMatrix * vec4(toTorch, 0.0)).xyz);
              float facing = 0.15 + 0.85 * max(dot(normal, towards), 0.0);
              float fade = facing * smoothstep(${MAX_REACH.toFixed(1)}, 0.0, reach)
                / (1.0 + reach * reach * ${FALLOFF.toFixed(2)});
              totalEmissiveRadiance += diffuseColor.rgb * uGlowColor * fade * uGlowStrength;
            }`,
          )
      },
      customProgramCacheKey: () => `torch-glow-${spots.length}`,
    },
  }
}

export function joinHooks(...hooks: readonly ShaderHooks[]): ShaderHooks {
  return {
    onBeforeCompile: (shader, renderer) => {
      for (const hook of hooks) {
        hook.onBeforeCompile(shader, renderer)
      }
    },
    customProgramCacheKey: () => hooks.map((hook) => hook.customProgramCacheKey()).join('|'),
  }
}
