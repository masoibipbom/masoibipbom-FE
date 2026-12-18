import { lazy, Suspense, useCallback, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { NightBackdrop } from './backdrop/NightBackdrop'
import { Panel, Screen } from './components/Screen'
import { HistoryGuard } from './app/HistoryGuard'
import { tryLockPortrait } from './app/orientation'
import { PageTransition } from './app/PageTransition'
import { RotateNotice } from './app/RotateNotice'
import { AudioProvider } from './audio/AudioProvider'
import { useSound } from './audio/sound-context'
import { endpoints } from './config'
import { shouldShowCover } from './cover/cover'
import { CoverScreen } from './cover/CoverScreen'
import { HomeScreen } from './screens/HomeScreen'
import { JoinScreen } from './screens/JoinScreen'
import { RolesScreen } from './screens/roles/RolesScreen'
import { RoomScreen } from './screens/room/RoomScreen'

const VillageScene = lazy(() =>
  import('./scene/VillageScene').then((module) => ({ default: module.VillageScene })),
)

type CoverStage = 'open' | 'closing' | 'gone'

function Game() {
  const { setSound } = useSound()
  const [cover, setCover] = useState<CoverStage>(() =>
    shouldShowCover(window.location.pathname) ? 'open' : 'gone',
  )
  const coverExited = useCallback(() => setCover('gone'), [])

  function enter() {
    setSound(true)
    void tryLockPortrait(screen.orientation ?? null)
    setCover('closing')
  }

  return (
    <>
      {cover !== 'open' && (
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
      )}
      {cover !== 'gone' && (
        <CoverScreen closing={cover === 'closing'} onEnter={enter} onExited={coverExited} />
      )}
    </>
  )
}

function Backdrop() {
  const inRoom = useLocation().pathname.startsWith('/room/')
  if (!inRoom) {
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
