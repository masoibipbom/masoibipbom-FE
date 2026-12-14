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
] as const

export type PaletteKey = (typeof PALETTE_KEYS)[number]

export type Palette = Readonly<Record<PaletteKey, string>>

export const OUTFIT_KEYS: readonly PaletteKey[] = [
  'night-mid',
  'dawn',
  'mist',
  'sunrise',
  'wood',
  'moonlight',
]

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
  }
}

export function documentPalette(): Palette {
  const style = getComputedStyle(document.documentElement)
  return readPalette((name) => style.getPropertyValue(name))
}

export function outfitColor(palette: Palette, seat: number): string {
  const key = OUTFIT_KEYS[seat % OUTFIT_KEYS.length] ?? 'mist'
  return palette[key]
}
