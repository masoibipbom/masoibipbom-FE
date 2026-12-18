import type { Asset } from './assets'

export type AssetLoaders = {
  readonly fonts: () => Promise<unknown>
  readonly file: (url: string) => Promise<unknown>
  readonly video: (url: string) => Promise<unknown>
}

export type PreloadProgress = {
  readonly done: number
  readonly total: number
}

export const VIDEO_CONCURRENCY = 2

export const LOAD_SPEED = 0.8

export type Pacing = {
  readonly speed: number
  readonly now: () => number
  readonly wait: (ms: number) => Promise<void>
}

export const FULL_SPEED: Pacing = {
  speed: 1,
  now: () => performance.now(),
  wait: () => Promise.resolve(),
}

export function restAfter(loadMs: number, speed: number): number {
  if (!(speed > 0) || speed >= 1 || !(loadMs > 0)) {
    return 0
  }
  return loadMs * (1 / speed - 1)
}

export function paced(speed: number): Pacing {
  return {
    speed,
    now: () => performance.now(),
    wait: (ms) => new Promise((resolve) => window.setTimeout(resolve, ms)),
  }
}

function settle(load: () => Promise<unknown>): Promise<void> {
  return load().then(
    () => undefined,
    () => undefined,
  )
}

async function runLimited(tasks: readonly (() => Promise<void>)[], limit: number): Promise<void> {
  let next = 0
  const worker = async () => {
    while (next < tasks.length) {
      const task = tasks[next]
      next += 1
      if (task) {
        await task()
      }
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, tasks.length)) }, worker))
}

export async function preloadAssets(
  assets: readonly Asset[],
  loaders: AssetLoaders,
  onProgress: (progress: PreloadProgress) => void,
  videoConcurrency = VIDEO_CONCURRENCY,
  pacing: Pacing = FULL_SPEED,
): Promise<void> {
  const total = assets.length
  let done = 0
  onProgress({ done, total })
  const track = (load: () => Promise<unknown>) => async () => {
    const startedAt = pacing.now()
    await settle(load)
    const rest = restAfter(pacing.now() - startedAt, pacing.speed)
    if (rest > 0) {
      await pacing.wait(rest)
    }
    done += 1
    onProgress({ done, total })
  }

  const firstWave: (() => Promise<void>)[] = []
  const videos: (() => Promise<void>)[] = []
  for (const asset of assets) {
    if (asset.kind === 'fonts') {
      firstWave.push(track(loaders.fonts))
    } else if (asset.kind === 'file') {
      firstWave.push(track(() => loaders.file(asset.url)))
    } else {
      videos.push(track(() => loaders.video(asset.url)))
    }
  }
  await Promise.all(firstWave.map((task) => task()))
  await runLimited(videos, videoConcurrency)
}

export function progressRatio({ done, total }: PreloadProgress): number {
  return total === 0 ? 0 : Math.min(1, done / total)
}

export const SKIP_AFTER_MS = 10_000

export function timedPercent(loadRatio: number, elapsedMs: number, minMs: number): number {
  const timeRatio = minMs > 0 ? elapsedMs / minMs : 1
  const ratio = Math.min(loadRatio, timeRatio)
  return Math.round(Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0)) * 100)
}
