import type { ShaderHooks } from './torch-glow'

export const WIND_X = 0.9
export const WIND_Z = 0.44
const MAX_DELTA = 0.1

export const windClock = { value: 0 }

export function blow(deltaSecs: number): void {
  windClock.value += Math.min(deltaSecs, MAX_DELTA)
}

export type Sway = {
  readonly reach: number
  readonly height: number
  readonly leavesOnly?: { readonly from: number; readonly to: number }
}

export function swayHooks({ reach, height, leavesOnly }: Sway): ShaderHooks {
  const mask = leavesOnly
    ? `float leafMark = textureLod(map, vMapUv, 0.0).a * 255.0;
      bend *= step(${leavesOnly.from.toFixed(1)}, leafMark) * step(leafMark, ${leavesOnly.to.toFixed(1)});`
    : ''
  return {
    onBeforeCompile: (shader) => {
      Object.assign(shader.uniforms, { uWind: windClock })
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uWind;
          ${leavesOnly ? 'uniform sampler2D map;' : ''}`,
        )
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          {
            mat4 placed = modelMatrix;
            #ifdef USE_INSTANCING
              placed = modelMatrix * instanceMatrix;
            #endif
            vec3 root = placed[3].xyz;
            float lift = clamp((placed * vec4(transformed, 1.0)).y / ${height.toFixed(2)}, 0.0, 1.0);
            float bend = lift * lift;
            ${mask}
            float gust = 0.55 + 0.45 * sin(uWind * 0.55 - dot(root.xz, vec2(${WIND_X.toFixed(2)}, ${WIND_Z.toFixed(2)})) * 0.28);
            float quiver = sin(uWind * 2.1 + root.x * 1.7 + root.z * 2.3);
            float along = gust * (0.6 + 0.4 * quiver);
            vec3 push = vec3(${WIND_X.toFixed(2)} * along, 0.0, ${WIND_Z.toFixed(2)} * along)
              + vec3(-${WIND_Z.toFixed(2)}, 0.0, ${WIND_X.toFixed(2)}) * 0.25 * gust * cos(uWind * 1.7 + root.z * 1.9);
            mvPosition.xyz += (viewMatrix * vec4(push * bend * ${reach.toFixed(3)}, 0.0)).xyz;
            gl_Position = projectionMatrix * mvPosition;
          }`,
        )
    },
    customProgramCacheKey: () => `sway-${reach}-${height}-${leavesOnly ? 'leaves' : 'all'}`,
  }
}
