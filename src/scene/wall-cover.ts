import { Color, type Texture } from 'three'
import { mixedHex, type Palette } from './palette'
import { noiseTexture } from './soft-noise'
import type { ShaderHooks } from './torch-glow'

const WALL_SPOT = `
  vec2 spot = facing.x > 0.5 ? vec2(vWall.z + 0.5, vWall.y) : vec2(vWall.x, vWall.y);
  spot = facing.y > 0.7 ? vec2(0.5, 0.95) : spot;
  spot.x = vHouse > 0.5 ? 1.0 - spot.x : spot.x;
  float sunk = facing.x > 0.5 ? smoothstep(0.4, 0.5, vWall.x) : 1.0;
  float foot = vWall.y;
  vec3 tint = vec3(0.82 + 0.36 * vHouse);
`

const DOOR_SPOT = `
  vec2 spot = vec2(0.14 + vWall.z * 1.7, 0.26 + vWall.y * 0.8);
  float band = min(abs(vWall.y - 0.16), abs(vWall.y - 0.5));
  float sunk = 1.0;
  float foot = vWall.y + 0.05;
  vec3 tint = mix(vec3(0.95, 0.78, 0.68), vec3(0.2, 0.21, 0.23), 1.0 - smoothstep(0.02, 0.026, band));
`

export function wallCover(palette: Palette, boards: Texture, piece: 'wall' | 'door'): ShaderHooks {
  const uniforms = {
    uBoards: { value: boards },
    uNoise: { value: noiseTexture() },
    uDamp: { value: new Color(mixedHex(palette, 'moss', 'stone-dark', 0.35)) },
  }
  return {
    onBeforeCompile: (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vWall;\nvarying float vHouse;\nvarying vec2 vPlace;',
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vWall = position;
          mat4 wallPlace = modelMatrix;
          #ifdef USE_INSTANCING
            wallPlace = modelMatrix * instanceMatrix;
          #endif
          vHouse = fract(sin(dot(wallPlace[3].xz, vec2(12.99, 78.23))) * 437.58);
          vec3 placed = (wallPlace * vec4(position, 1.0)).xyz;
          vPlace = vec2(placed.x + placed.z, placed.y);`,
        )
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vWall;
          varying float vHouse;
          varying vec2 vPlace;
          uniform sampler2D uBoards;
          uniform sampler2D uNoise;
          uniform vec3 uDamp;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            vec3 facing = abs(normalize(cross(dFdx(vWall), dFdy(vWall))));
            ${piece === 'door' ? DOOR_SPOT : WALL_SPOT}
            float broad = texture2D(uNoise, vPlace * 0.17).r;
            float fine = texture2D(uNoise, vPlace * 0.6 + 0.3).r;
            float drip = texture2D(uNoise, vec2(vPlace.x * 0.9, vPlace.y * 0.06)).r;
            diffuseColor.rgb = texture2D(uBoards, spot).rgb * tint;
            diffuseColor.rgb *= 0.75 + 0.5 * broad;
            diffuseColor.rgb *= mix(0.42, 1.0, sunk);
            diffuseColor.rgb *= 1.0 - 0.45 * smoothstep(0.55, 1.0, foot) * smoothstep(0.35, 0.8, drip);
            float climb = 0.06 + broad * 0.34;
            float damp = (1.0 - smoothstep(climb * 0.35, climb + 0.06, foot + (fine - 0.5) * 0.16));
            diffuseColor.rgb = mix(diffuseColor.rgb, uDamp * (0.5 + fine * 0.8), damp * 0.8);
          }`,
        )
    },
    customProgramCacheKey: () => `wall-cover-${piece}`,
  }
}
