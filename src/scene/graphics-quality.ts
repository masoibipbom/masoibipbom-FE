import { create } from 'zustand'

export const GRAPHICS_LEVELS = ['very_low', 'low', 'medium', 'high'] as const

export type GraphicsQuality = (typeof GRAPHICS_LEVELS)[number]

export const QUALITY_LABELS: Readonly<Record<GraphicsQuality, string>> = {
  very_low: 'Rất thấp',
  low: 'Thấp',
  medium: 'Vừa',
  high: 'Cao',
}

export type QualityProfile = {
  readonly maxPixelRatio: number
  readonly sunShadow: boolean
  readonly fireShadow: boolean
  readonly sunShadowMap: number
  readonly postEffects: boolean
  readonly bloom: boolean
  readonly smaa: boolean
  readonly undergrowthShare: number
}

export const QUALITY_PROFILES: Readonly<Record<GraphicsQuality, QualityProfile>> = {
  high: {
    maxPixelRatio: 2,
    sunShadow: true,
    fireShadow: true,
    sunShadowMap: 1024,
    postEffects: true,
    bloom: true,
    smaa: true,
    undergrowthShare: 1,
  },
  medium: {
    maxPixelRatio: 1.5,
    sunShadow: true,
    fireShadow: false,
    sunShadowMap: 1024,
    postEffects: true,
    bloom: true,
    smaa: false,
    undergrowthShare: 1,
  },
  low: {
    maxPixelRatio: 1,
    sunShadow: true,
    fireShadow: false,
    sunShadowMap: 512,
    postEffects: true,
    bloom: false,
    smaa: false,
    undergrowthShare: 0.5,
  },
  very_low: {
    maxPixelRatio: 1,
    sunShadow: false,
    fireShadow: false,
    sunShadowMap: 512,
    postEffects: false,
    bloom: false,
    smaa: false,
    undergrowthShare: 0.5,
  },
}

export const GRAPHICS_KEY = 'masoibipbom:graphics'

type QualityStorage = Pick<Storage, 'getItem' | 'setItem'>

function isQuality(value: string | null | undefined): value is GraphicsQuality {
  return GRAPHICS_LEVELS.some((level) => level === value)
}

export function readQuality(storage: QualityStorage | null): GraphicsQuality {
  try {
    const stored = storage?.getItem(GRAPHICS_KEY)
    return isQuality(stored) ? stored : 'high'
  } catch {
    return 'high'
  }
}

export function qualityAt(index: number): GraphicsQuality {
  const clamped = Math.min(GRAPHICS_LEVELS.length - 1, Math.max(0, Math.round(index)))
  return GRAPHICS_LEVELS[clamped] ?? 'high'
}

export function saveQuality(storage: QualityStorage | null, quality: GraphicsQuality): void {
  try {
    storage?.setItem(GRAPHICS_KEY, quality)
  } catch {
    return
  }
}

export function thinned<T>(items: readonly T[], share: number): readonly T[] {
  if (share >= 1) {
    return items
  }
  const step = 1 / Math.max(share, 0.01)
  return items.filter((_, index) => Math.floor(index % step) === 0)
}

function deviceStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

type GraphicsState = {
  readonly quality: GraphicsQuality
  readonly setQuality: (quality: GraphicsQuality) => void
}

export const useGraphics = create<GraphicsState>((set) => ({
  quality: readQuality(deviceStorage()),
  setQuality: (quality) => {
    saveQuality(deviceStorage(), quality)
    set({ quality })
  },
}))

export function useQualityProfile(): QualityProfile {
  return QUALITY_PROFILES[useGraphics((state) => state.quality)]
}
