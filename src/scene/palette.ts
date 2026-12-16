import { Color } from 'three'

export const PALETTE_KEYS = [
  'night',
  'night-mid',
  'moonlight',
  'amber',
  'sunrise',
  'dawn',
  'wolf',
  'lovers',
  'wood',
  'mist',
  'stone',
  'stone-dark',
  'moss',
  'moss-deep',
  'daylight',
] as const

export type PaletteKey = (typeof PALETTE_KEYS)[number]

export type Palette = Readonly<Record<PaletteKey, string>>

export function mixedHex(
  palette: Palette,
  from: PaletteKey,
  to: PaletteKey,
  share: number,
): string {
  return `#${new Color(palette[from]).lerp(new Color(palette[to]), share).getHexString()}`
}

export function readPalette(readVariable: (name: string) => string): Palette {
  const read = (key: PaletteKey) => readVariable(`--color-${key}`).trim()
  return {
    night: read('night'),
    'night-mid': read('night-mid'),
    moonlight: read('moonlight'),
    amber: read('amber'),
    sunrise: read('sunrise'),
    dawn: read('dawn'),
    wolf: read('wolf'),
    lovers: read('lovers'),
    wood: read('wood'),
    mist: read('mist'),
    stone: read('stone'),
    'stone-dark': read('stone-dark'),
    moss: read('moss'),
    'moss-deep': read('moss-deep'),
    daylight: read('daylight'),
  }
}

export function documentPalette(): Palette {
  const style = getComputedStyle(document.documentElement)
  return readPalette((name) => style.getPropertyValue(name))
}
