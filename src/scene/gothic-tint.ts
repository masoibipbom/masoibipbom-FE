import { Color, SRGBColorSpace } from 'three'
import type { Palette } from './palette'
import { LEAF_MARK, ROOF_MARK } from './surface-detail'

export type Rgb = readonly [number, number, number]

export type TintFamily = 'stone' | 'timber' | 'leaf' | 'thatch' | 'shingle'

export type TintRamp = { readonly dark: Rgb; readonly light: Rgb }

export type TintRamps = Readonly<Record<TintFamily, TintRamp>>

const GREY_SATURATION = 0.2
const PALE_LIGHTNESS = 0.85
const RAMP_START = 0.2
const RAMP_SPAN = 0.6
const OPAQUE = 255

function mixed(palette: Palette, from: keyof Palette, to: keyof Palette, share: number): Rgb {
  const out = { r: 0, g: 0, b: 0 }
  new Color(palette[from]).lerp(new Color(palette[to]), share).getRGB(out, SRGBColorSpace)
  return [out.r * 255, out.g * 255, out.b * 255]
}

export function villageRamps(palette: Palette): TintRamps {
  return {
    stone: {
      dark: mixed(palette, 'stone-dark', 'stone', 0.2),
      light: mixed(palette, 'stone', 'mist', 0.45),
    },
    timber: {
      dark: mixed(palette, 'stone-dark', 'wood', 0.45),
      light: mixed(palette, 'wood', 'mist', 0.2),
    },
    leaf: {
      dark: mixed(palette, 'moss-deep', 'stone-dark', 0.7),
      light: mixed(palette, 'moss-deep', 'stone', 0.4),
    },
    thatch: {
      dark: mixed(palette, 'stone-dark', 'moss-deep', 0.5),
      light: mixed(palette, 'moss', 'wood', 0.6),
    },
    shingle: {
      dark: mixed(palette, 'stone-dark', 'wood', 0.3),
      light: mixed(palette, 'wood', 'stone', 0.5),
    },
  }
}

export function tintFamily(hue: number, saturation: number, lightness: number): TintFamily {
  if (saturation < GREY_SATURATION || lightness > PALE_LIGHTNESS) {
    return 'stone'
  }
  if (hue >= 80 && hue < 185) {
    return 'leaf'
  }
  if (hue >= 185 && hue < 248) {
    return 'thatch'
  }
  if (hue >= 248 && hue < 340) {
    return 'shingle'
  }
  return 'timber'
}

function surfaceMark(family: TintFamily): number {
  switch (family) {
    case 'leaf':
      return LEAF_MARK
    case 'thatch':
    case 'shingle':
      return ROOF_MARK
    case 'stone':
    case 'timber':
      return OPAQUE
  }
}

function hsl(red: number, green: number, blue: number): [number, number, number] {
  const max = Math.max(red, green, blue) / 255
  const min = Math.min(red, green, blue) / 255
  const lightness = (max + min) / 2
  const range = max - min
  if (range === 0) {
    return [0, 0, lightness]
  }
  const saturation = range / (1 - Math.abs(2 * lightness - 1))
  const [r, g, b] = [red / 255, green / 255, blue / 255]
  const sector =
    max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4
  return [sector * 60, saturation, lightness]
}

export function tintColor([red, green, blue]: Rgb, ramps: TintRamps): Rgb {
  const [hue, saturation, lightness] = hsl(red, green, blue)
  const ramp = ramps[tintFamily(hue, saturation, lightness)]
  const t = Math.min(1, Math.max(0, (lightness - RAMP_START) / RAMP_SPAN))
  const mix = (from: number, to: number) => Math.round(from + (to - from) * t)
  return [
    mix(ramp.dark[0], ramp.light[0]),
    mix(ramp.dark[1], ramp.light[1]),
    mix(ramp.dark[2], ramp.light[2]),
  ]
}

export function tintPixels(pixels: Uint8ClampedArray, ramps: TintRamps): void {
  for (let index = 0; index + 3 < pixels.length; index += 4) {
    const [red, green, blue] = [pixels[index] ?? 0, pixels[index + 1] ?? 0, pixels[index + 2] ?? 0]
    pixels.set(tintColor([red, green, blue], ramps), index)
    if (pixels[index + 3] === OPAQUE) {
      pixels[index + 3] = surfaceMark(tintFamily(...hsl(red, green, blue)))
    }
  }
}
