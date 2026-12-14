import { describe, expect, it } from 'vitest'
import type { Asset } from './assets'
import { type AssetLoaders, type PreloadProgress, preloadAssets, progressRatio } from './preload'

function deferred() {
  let resolve: () => void = () => undefined
  let reject: () => void = () => undefined
  const promise = new Promise<void>((ok, fail) => {
    resolve = ok
    reject = () => fail(new Error('lỗi'))
  })
  return { promise, resolve, reject }
}

const ASSETS: readonly Asset[] = [
  { kind: 'fonts' },
  { kind: 'file', url: '/a.glb' },
  { kind: 'file', url: '/b.webp' },
  { kind: 'video', url: '/1.mp4' },
  { kind: 'video', url: '/2.mp4' },
  { kind: 'video', url: '/3.mp4' },
]

describe('preloadAssets', () => {
  it('đếm cả file lỗi là xong để màn tải không kẹt', async () => {
    const seen: PreloadProgress[] = []
    const loaders: AssetLoaders = {
      fonts: () => Promise.resolve(),
      file: (url) => (url === '/a.glb' ? Promise.reject(new Error('404')) : Promise.resolve()),
      video: () => Promise.reject(new Error('hỏng')),
    }
    await preloadAssets(ASSETS, loaders, (progress) => seen.push(progress))
    expect(seen[0]).toEqual({ done: 0, total: 6 })
    expect(seen.at(-1)).toEqual({ done: 6, total: 6 })
  })

  it('tải video sau file, mỗi lúc không quá giới hạn', async () => {
    const started: string[] = []
    const fileGate = deferred()
    const videos = new Map<string, ReturnType<typeof deferred>>()
    const loaders: AssetLoaders = {
      fonts: () => Promise.resolve(),
      file: (url) => {
        started.push(url)
        return fileGate.promise
      },
      video: (url) => {
        started.push(url)
        const gate = deferred()
        videos.set(url, gate)
        return gate.promise
      },
    }
    const run = preloadAssets(ASSETS, loaders, () => undefined, 2)
    await Promise.resolve()
    expect(started).toEqual(['/a.glb', '/b.webp'])

    fileGate.resolve()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(started).toEqual(['/a.glb', '/b.webp', '/1.mp4', '/2.mp4'])

    videos.get('/1.mp4')?.reject()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(started.at(-1)).toBe('/3.mp4')

    videos.get('/2.mp4')?.resolve()
    videos.get('/3.mp4')?.resolve()
    await run
  })
})

describe('progressRatio', () => {
  it('trả tỉ lệ 0..1, chưa biết tổng thì là 0', () => {
    expect(progressRatio({ done: 3, total: 6 })).toBe(0.5)
    expect(progressRatio({ done: 0, total: 0 })).toBe(0)
    expect(progressRatio({ done: 9, total: 6 })).toBe(1)
  })
})
