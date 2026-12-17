export type SkyState = {
  nightness: number
}

export const skyState: SkyState = { nightness: 1 }

export function nightShare(nightness: number, from: number, full: number): number {
  const share = Math.min(1, Math.max(0, (nightness - from) / (full - from)))
  return share * share * (3 - 2 * share)
}
