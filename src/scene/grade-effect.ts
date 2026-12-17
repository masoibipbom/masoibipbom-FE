import { Effect } from 'postprocessing'
import { Color, Uniform } from 'three'
import type { Palette } from './palette'

export const GRAIN_STRENGTH = 0.045
export const FADE_STRENGTH = 0.22
export const DAY_FADE_STRENGTH = 0.06
export const TONE_STRENGTH = 0.3

const FRAGMENT = `
uniform vec3 shadowTint;
uniform vec3 lightTint;
uniform float fade;
uniform float tone;
uniform float grain;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  float light = dot(inputColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  float level = sqrt(clamp(light, 0.0, 1.0));
  vec3 faded = mix(inputColor.rgb, vec3(light), fade);
  vec3 toned = faded * mix(shadowTint, lightTint, smoothstep(0.1, 0.75, level));
  vec3 color = mix(faded, toned, tone);
  float noise = rand(uv + fract(time * 0.37)) - 0.5;
  outputColor = vec4(max(color + noise * grain * level, vec3(0.0)), inputColor.a);
}
`

export function fadeFor(nightness: number): number {
  return DAY_FADE_STRENGTH + (FADE_STRENGTH - DAY_FADE_STRENGTH) * nightness
}

function tint(color: string): Color {
  const value = new Color(color)
  const light = value.r * 0.2126 + value.g * 0.7152 + value.b * 0.0722
  return value.multiplyScalar(1 / light)
}

export class GradeEffect extends Effect {
  private readonly fade: Uniform<number>

  constructor(palette: Palette) {
    const fade = new Uniform(FADE_STRENGTH)
    super('GradeEffect', FRAGMENT, {
      uniforms: new Map<string, Uniform>([
        ['shadowTint', new Uniform(tint(palette['night-mid']))],
        ['lightTint', new Uniform(tint(palette.sunrise))],
        ['fade', fade],
        ['tone', new Uniform(TONE_STRENGTH)],
        ['grain', new Uniform(GRAIN_STRENGTH)],
      ]),
    })
    this.fade = fade
  }

  followSky(nightness: number): void {
    this.fade.value = fadeFor(nightness)
  }
}
