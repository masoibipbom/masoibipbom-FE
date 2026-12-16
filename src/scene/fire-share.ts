export const DAY_FIRE_SHARE = 0.3

export function fireShare(nightness: number): number {
  return DAY_FIRE_SHARE + (1 - DAY_FIRE_SHARE) * nightness
}
