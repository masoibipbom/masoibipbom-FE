import { Color } from 'three'

export type SkyState = {
  nightness: number
  readonly sky: Color
}

export const skyState: SkyState = { nightness: 1, sky: new Color() }
