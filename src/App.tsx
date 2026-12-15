import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Panel, Screen } from './components/Screen'
import { HistoryGuard } from './app/HistoryGuard'
import { AudioProvider } from './audio/AudioProvider'
import { endpoints } from './config'
import { VillageScene } from './scene/VillageScene'
import { HomeScreen } from './screens/HomeScreen'
import { JoinScreen } from './screens/JoinScreen'
import { RolesScreen } from './screens/roles/RolesScreen'
import { RoomScreen } from './screens/room/RoomScreen'

export function App() {
  return (
    <BrowserRouter>
      <HistoryGuard />
      <VillageScene />
      {endpoints ? (
        <AudioProvider>
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/join/:code" element={<JoinScreen />} />
            <Route path="/room/:code" element={<RoomScreen />} />
            <Route path="/roles" element={<RolesScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AudioProvider>
      ) : (
        <Screen>
          <Panel>
            <p>Thiếu hoặc sai biến VITE_API_URL nên không biết địa chỉ server.</p>
          </Panel>
        </Screen>
      )}
    </BrowserRouter>
  )
}
