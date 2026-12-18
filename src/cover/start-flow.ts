export const START_FADE_MS = 1000
export const MENU_REVEAL_MS = 1000

export type StartStage = 'cover' | 'closing' | 'loading' | 'leaving' | 'gone'

export type StartLayers = {
  readonly cover: boolean
  readonly loading: boolean
  readonly routes: boolean
}

export function firstStage(pathname: string, showCover: (pathname: string) => boolean): StartStage {
  return showCover(pathname) ? 'cover' : 'gone'
}

export function startLayers(stage: StartStage): StartLayers {
  return {
    cover: stage === 'cover' || stage === 'closing',
    loading: stage === 'closing' || stage === 'loading' || stage === 'leaving',
    routes: stage === 'gone',
  }
}

export function afterCover(stage: StartStage): StartStage {
  return stage === 'closing' ? 'loading' : stage
}

export function afterLoading(stage: StartStage): StartStage {
  return stage === 'loading' ? 'leaving' : stage
}

export function afterFade(stage: StartStage): StartStage {
  return stage === 'leaving' ? 'gone' : stage
}
