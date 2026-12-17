import { create } from 'zustand'
import type { Volumes } from './audio-engine'

export type VolumeKind = keyof Volumes

export const VOLUME_KEY = 'masoibipbom:volume'
export const VOLUME_STEP = 0.05
export const DEFAULT_VOLUMES: Volumes = { music: 1, sfx: 1 }

type VolumeStorage = Pick<Storage, 'getItem' | 'setItem'>

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) {
    return 1
  }
  return Math.round(Math.min(1, Math.max(0, value)) / VOLUME_STEP) * VOLUME_STEP
}

function storedLevel(source: object, kind: VolumeKind): number {
  const value: unknown = kind in source ? Reflect.get(source, kind) : undefined
  return typeof value === 'number' ? clampVolume(value) : DEFAULT_VOLUMES[kind]
}

export function readVolumes(storage: VolumeStorage | null): Volumes {
  try {
    const text = storage?.getItem(VOLUME_KEY)
    if (!text) {
      return DEFAULT_VOLUMES
    }
    const parsed: unknown = JSON.parse(text)
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_VOLUMES
    }
    return { music: storedLevel(parsed, 'music'), sfx: storedLevel(parsed, 'sfx') }
  } catch {
    return DEFAULT_VOLUMES
  }
}

export function saveVolumes(storage: VolumeStorage | null, volumes: Volumes): void {
  try {
    storage?.setItem(VOLUME_KEY, JSON.stringify(volumes))
  } catch {
    return
  }
}

function deviceStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

type VolumeState = {
  readonly volumes: Volumes
  readonly setVolume: (kind: VolumeKind, value: number) => void
}

export const useVolumes = create<VolumeState>((set, get) => ({
  volumes: readVolumes(deviceStorage()),
  setVolume: (kind, value) => {
    const volumes = { ...get().volumes, [kind]: clampVolume(value) }
    saveVolumes(deviceStorage(), volumes)
    set({ volumes })
  },
}))
