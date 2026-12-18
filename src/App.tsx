import { lazy, Suspense, useCallback, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { NightBackdrop } from './backdrop/NightBackdrop'
import { Panel, Screen } from './components/Screen'
import { HistoryGuard } from './app/HistoryGuard'
import { tryLockPortrait } from './app/orientation'
import { PageTransition } from './app/PageTransition'
import { RotateNotice } from './app/RotateNotice'
import { useShownBackdrop } from './app/shown-page'
import { AudioProvider } from './audio/AudioProvider'
import { useSound } from './audio/sound-context'
import { endpoints } from './config'
import { shouldShowCover } from './cover/cover'
import { CoverScreen } from './cover/CoverScreen'
import { MenuReveal } from './cover/MenuReveal'
import {
  afterCover,
  afterFade,
  afterLoading,
  firstStage,
  type StartStage,
  startLayers,
} from './cover/start-flow'
import { StartLoading } from './loading/StartLoading'
import { HomeScreen } from './screens/HomeScreen'
import { JoinScreen } from './screens/JoinScreen'
import { RolesScreen } from './screens/roles/RolesScreen'
import { RoomScreen } from './screens/room/RoomScreen'

const VillageScene = lazy(() =>
  import('./scene/VillageScene').then((module) => ({ default: module.VillageScene })),
)

function Game() {
  const { setSound } = useSound()
  const [stage, setStage] = useState<StartStage>(() =>
    firstStage(window.location.pathname, shouldShowCover),
  )
  const [revealMenu] = useState(() => stage !== 'gone')
  const layers = startLayers(stage)
  const coverExited = useCallback(() => setStage(afterCover), [])
  const loadingReady = useCallback(() => setStage(afterLoading), [])
  const loadingExited = useCallback(() => setStage(afterFade), [])

  function enter() {
    setSound(true)
    void tryLockPortrait(screen.orientation ?? null)
    setStage('closing')
  }

  return (
    <>
      {layers.routes && (
        <MenuReveal active={revealMenu}>
          <PageTransition>
            {(location) => (
              <Routes location={location}>
                <Route path="/" element={<HomeScreen />} />
                <Route path="/join/:code" element={<JoinScreen />} />
                <Route path="/room/:code" element={<RoomScreen />} />
                <Route path="/roles" element={<RolesScreen />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            )}
          </PageTransition>
        </MenuReveal>
      )}
      {layers.loading && (
        <StartLoading
          leaving={stage === 'leaving'}
          onReady={loadingReady}
          onExited={loadingExited}
        />
      )}
      {layers.cover && (
        <CoverScreen closing={stage === 'closing'} onEnter={enter} onExited={coverExited} />
      )}
    </>
  )
}

function Backdrop() {
  if (useShownBackdrop() === 'night') {
    return <NightBackdrop />
  }
  return (
    <Suspense fallback={null}>
      <VillageScene />
    </Suspense>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <HistoryGuard />
      <Backdrop />
      {endpoints ? (
        <AudioProvider>
          <Game />
        </AudioProvider>
      ) : (
        <Screen>
          <Panel>
            <p>Thiếu hoặc sai biến VITE_API_URL nên không biết địa chỉ server.</p>
          </Panel>
        </Screen>
      )}
      <RotateNotice />
    </BrowserRouter>
  )
}
