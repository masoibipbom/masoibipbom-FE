import { createContext, useContext } from 'react'
import type { AudioEngine } from './audio-engine'

export type Sound = {
  readonly soundOn: boolean
  setSound(on: boolean): void
}

export const SoundContext = createContext<Sound>({
  soundOn: false,
  setSound: () => undefined,
})

export function useSound(): Sound {
  return useContext(SoundContext)
}

const SILENT_ENGINE: AudioEngine = {
  setEnabled: () => undefined,
  setMusic: () => undefined,
  playSfx: () => undefined,
  attachVideo: () => undefined,
  setVideoLevel: () => undefined,
  setVolumes: () => undefined,
  dispose: () => undefined,
}

export const AudioEngineContext = createContext<AudioEngine>(SILENT_ENGINE)

export function useAudioEngine(): AudioEngine {
  return useContext(AudioEngineContext)
}
