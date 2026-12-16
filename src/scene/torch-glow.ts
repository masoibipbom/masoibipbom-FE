import { Color, type Material, Vector3 } from 'three'

export type ShaderHooks = Pick<Material, 'onBeforeCompile' | 'customProgramCacheKey'>

export type GlowReach = {
  readonly reach: number
  readonly falloff: number
  readonly strength: number
}

export type TorchGlow = {
  readonly hooks: ShaderHooks
  readonly dimmed: (gain: number) => ShaderHooks
  readonly spots: readonly Vector3[]
  readonly shine: (share: number, color: Color) => void
}

export function createTorchGlow(
  spots: readonly (readonly [number, number, number])[],
  { reach, falloff, strength: full }: GlowReach,
): TorchGlow {
  const strength = { value: 0 }
  const places = spots.map((spot) => new Vector3(...spot))
  const color = new Color()
  const uniforms = {
    uGlowSpots: { value: places },
    uGlowColor: { value: color },
    uGlowStrength: strength,
  }
  const dimmed = (gain: number): ShaderHooks => ({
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
            if (uGlowStrength > 0.0) for (int index = 0; index < ${spots.length}; index++) {
              vec3 toTorch = uGlowSpots[index] - vGlow;
              float reach = length(toTorch);
              if (reach > ${reach.toFixed(1)}) continue;
              vec3 towards = normalize((viewMatrix * vec4(toTorch, 0.0)).xyz);
              float facing = 0.15 + 0.85 * max(dot(normal, towards), 0.0);
              float fade = facing * smoothstep(${reach.toFixed(1)}, 0.0, reach)
                / (1.0 + reach * reach * ${falloff.toFixed(2)});
              totalEmissiveRadiance += diffuseColor.rgb * uGlowColor * fade * uGlowStrength * ${gain.toFixed(3)};
            }`,
        )
    },
    customProgramCacheKey: () => `torch-glow-${spots.length}-${reach}-${gain}`,
  })
  return {
    spots: places,
    shine: (share, tone) => {
      strength.value = full * share
      color.copy(tone)
    },
    hooks: dimmed(1),
    dimmed,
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
