import { useEffect, useState } from 'react'
import { START_FADE_MS } from '../cover/start-flow'
import { startAssets } from './assets'
import { browserLoaders } from './browser-loaders'
import { SKIP_AFTER_MS, progressRatio, timedPercent } from './preload'
import { startPreload, useStartPreload } from './preload-store'
import { TipLoading } from './TipLoading'
import { SLIDE_MS } from './tips'

export const START_MIN_MS = SLIDE_MS
const TICK_MS = 100

type StartLoadingProps = {
  readonly leaving: boolean
  readonly onReady: () => void
  readonly onExited: () => void
}

export function StartLoading({ leaving, onReady, onExited }: StartLoadingProps) {
  const done = useStartPreload((state) => state.done)
  const total = useStartPreload((state) => state.total)
  const finished = useStartPreload((state) => state.finished)
  const [elapsed, setElapsed] = useState(0)
  const [canSkip, setCanSkip] = useState(false)
  const percent = timedPercent(finished ? 1 : progressRatio({ done, total }), elapsed, START_MIN_MS)
  const ready = finished && percent === 100

  useEffect(() => {
    void startPreload.start(startAssets(), browserLoaders)
    const startedAt = performance.now()
    const tick = window.setInterval(() => {
      const now = performance.now() - startedAt
      setElapsed(now)
      if (now >= START_MIN_MS) {
        window.clearInterval(tick)
      }
    }, TICK_MS)
    const skip = window.setTimeout(() => setCanSkip(true), SKIP_AFTER_MS)
    return () => {
      window.clearInterval(tick)
      window.clearTimeout(skip)
    }
  }, [])

  useEffect(() => {
    if (ready && !leaving) {
      onReady()
    }
  }, [ready, leaving, onReady])

  const status = ready ? 'Làng đã sẵn sàng' : 'Đang tải hình ảnh và phông chữ…'

  return (
    <TipLoading
      showTips={false}
      framed={false}
      percent={percent}
      status={status}
      leaving={leaving}
      fadeMs={START_FADE_MS}
      onExited={onExited}
      onSkip={!finished && canSkip ? onReady : undefined}
    />
  )
}
