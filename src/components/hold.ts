export function holdProgress(elapsedMs: number, durationMs: number): number {
  if (durationMs <= 0) {
    return 1
  }
  return Math.min(1, Math.max(0, elapsedMs / durationMs))
}

export function holdSecondsLeft(elapsedMs: number, durationMs: number): number {
  return Math.max(0, Math.ceil((durationMs - elapsedMs) / 1000))
}

export function isHoldKey(key: string): boolean {
  return key === ' ' || key === 'Enter'
}
