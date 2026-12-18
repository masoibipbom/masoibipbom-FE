import { useEffect, useState } from 'react'
import { useNightTheme } from '../../backdrop/night-theme'
import { SKIP_AFTER_MS, progressRatio } from '../../loading/preload'
import { useRoomPreload } from '../../loading/preload-store'
import { roomDeck } from '../../loading/room-slides'
import { TipLoading } from '../../loading/TipLoading'

const DECK = roomDeck()

type LoadingScreenProps = {
  readonly code: string
  readonly assetsReady: boolean
  readonly onSkip: () => void
  readonly leaving?: boolean
  readonly onExited?: () => void
}

export function LoadingScreen({
  code,
  assetsReady,
  onSkip,
  leaving = false,
  onExited,
}: LoadingScreenProps) {
  const done = useRoomPreload((state) => state.done)
  const total = useRoomPreload((state) => state.total)
  const [canSkip, setCanSkip] = useState(false)
  const percent = assetsReady ? 100 : Math.round(progressRatio({ done, total }) * 100)
  useNightTheme(!leaving)

  useEffect(() => {
    const timer = window.setTimeout(() => setCanSkip(true), SKIP_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [])

  const status = assetsReady
    ? `Đang vào phòng ${code}…`
    : total === 0
      ? 'Đang chuẩn bị…'
      : `Đang tải hình ảnh, âm thanh và video ${done}/${total}`

  return (
    <TipLoading
      images={DECK.images}
      tips={DECK.tips}
      pairedTips={DECK.paired}
      percent={percent}
      status={status}
      leaving={leaving}
      onExited={onExited}
      onSkip={!assetsReady && canSkip ? onSkip : undefined}
    />
  )
}
