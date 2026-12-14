import { createContext, useContext } from 'react'

export type CutsceneSound = {
  readonly soundOn: boolean
  setSound(on: boolean): void
}

export const CutsceneSoundContext = createContext<CutsceneSound>({
  soundOn: false,
  setSound: () => undefined,
})

export function useCutsceneSound(): CutsceneSound {
  return useContext(CutsceneSoundContext)
}
