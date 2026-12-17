import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import type { CharacterModel } from './characters'

export type PortraitImages = Readonly<Partial<Record<CharacterModel, string>>>

export const portraitStore = createStore<PortraitImages>(() => ({}))

export function usePortrait(model: CharacterModel): string | null {
  return useStore(portraitStore, (images) => images[model] ?? null)
}

export function uprightPixels(source: Uint8Array, size: number): Uint8ClampedArray<ArrayBuffer> {
  const stride = size * 4
  const pixels = new Uint8ClampedArray(stride * size)
  for (let y = 0; y < size; y += 1) {
    const from = (size - 1 - y) * stride
    for (let x = 0; x < stride; x += 4) {
      const alpha = source[from + x + 3] ?? 0
      if (alpha === 0) {
        continue
      }
      const gain = 255 / alpha
      const to = y * stride + x
      pixels[to] = (source[from + x] ?? 0) * gain
      pixels[to + 1] = (source[from + x + 1] ?? 0) * gain
      pixels[to + 2] = (source[from + x + 2] ?? 0) * gain
      pixels[to + 3] = alpha
    }
  }
  return pixels
}
