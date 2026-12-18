import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { credentialStore, roomsApi } from '../../app/services'
import { watchChatExpiry } from '../../chat/chat-expiry'
import { endpoints } from '../../config'
import { CutsceneStage } from '../../cutscene/CutsceneStage'
import { faceStore, watchFaces } from '../../faces/face-store'
import { FilmScreen } from '../../film/FilmScreen'
import { useFilmBeat } from '../../film/film-store'
import { useFilmDirector } from '../../film/use-film-director'
import { roomAssets } from '../../loading/assets'
import { browserLoaders } from '../../loading/browser-loaders'
import { roomPreload, useRoomPreload } from '../../loading/preload-store'
import { setRoomReady } from '../../loading/room-ready'
import { normalizeRoomCode } from '../../lobby/validation'
import type { RoomConnection } from '../../net/connection'
import { connectRoom } from '../../net/room-session'
import { watchWake } from '../../net/wake'
import { setOverview } from '../../scene/camera-mode'
import { stopSpin } from '../../scene/camera-spin'
import { resetCameraView } from '../../scene/camera-view'
import { roomStore, useRoom } from '../../store/room-store'
import { EndNotice } from './EndNotice'
import { GameScreen } from './game/GameScreen'
import { LoadingScreen } from './LoadingScreen'
import { Lobby } from './Lobby'
import { type RoomCommands, RoomCommandsContext } from './room-commands'
import styles from './RoomScreen.module.css'

export function RoomScreen() {
  const { code: rawCode = '' } = useParams()
  const code = normalizeRoomCode(rawCode)
  if (!code) {
    return <Navigate to="/" replace />
  }
  return <Room key={code} code={code} />
}

function Room({ code }: { code: string }) {
  const [credentials] = useState(() => credentialStore.load(code))
  const [attempt, setAttempt] = useState(0)
  const connection = useRef<RoomConnection | null>(null)
  const status = useRoom((state) => state.status)
  const end = useRoom((state) => state.end)
  const view = useRoom((state) => state.view)
  const preloaded = useRoomPreload((state) => state.finished)
  const [skipped, setSkipped] = useState(false)
  const assetsReady = preloaded || skipped
  const [veilGone, setVeilGone] = useState(false)
  const hideVeil = useCallback(() => setVeilGone(true), [])
  const filmBeat = useFilmBeat()
  useFilmDirector()

  const commands = useMemo<RoomCommands>(
    () => ({
      request: (message) =>
        connection.current
          ? connection.current.request(message)
          : Promise.resolve({ ok: false, code: 'disconnected', message: 'Chưa kết nối tới phòng' }),
    }),
    [],
  )

  useEffect(() => {
    void roomPreload.start(roomAssets(), browserLoaders)
  }, [])

  const loadingShown = credentials !== null && end === null && (!view || !assetsReady)
  useEffect(() => {
    setOverview(loadingShown)
    setRoomReady(!loadingShown)
  }, [loadingShown])
  useEffect(
    () => () => {
      setOverview(false)
      setRoomReady(false)
      resetCameraView()
      stopSpin()
    },
    [],
  )

  useEffect(() => {
    if (!credentials || !endpoints || !roomsApi) {
      return
    }
    const opened = connectRoom({
      endpoints,
      code,
      credentials,
      api: roomsApi,
      store: roomStore,
      credentialStore,
    })
    connection.current = opened
    const stopWatching = watchWake(() => opened.resume())
    const stopExpiring = watchChatExpiry(roomStore)
    const api = roomsApi
    const stopFaces = watchFaces(roomStore, faceStore, {
      fetchFace: async (playerId) => {
        const result = await api.getFace(code, credentials.token, playerId)
        return result.ok ? result.data : null
      },
      createUrl: (photo) => URL.createObjectURL(photo),
      revokeUrl: (url) => URL.revokeObjectURL(url),
    })
    return () => {
      stopWatching()
      stopExpiring()
      stopFaces()
      opened.stop()
      connection.current = null
      roomStore.getState().reset()
    }
  }, [code, credentials, attempt])

  if (!credentials) {
    return <Navigate to={`/join/${code}`} replace />
  }
  if (end === 'left') {
    return <Navigate to="/" replace />
  }
  if (end) {
    return <EndNotice end={end} code={code} onReconnect={() => setAttempt((n) => n + 1)} />
  }
  const loading = !view || !assetsReady
  if (loading && veilGone) {
    setVeilGone(false)
  }
  const veil = (loading || !veilGone) && (
    <LoadingScreen
      code={code}
      assetsReady={assetsReady}
      onSkip={() => setSkipped(true)}
      leaving={!loading}
      onExited={hideVeil}
    />
  )

  return (
    <RoomCommandsContext value={commands}>
      {veil}
      {view && assetsReady && (
        <>
          {status === 'reconnecting' && (
            <div className={styles.banner} role="status">
              Mất kết nối, đang thử lại…
            </div>
          )}
          <CutsceneStage>
            {view.room.status === 'lobby' ? (
              <Lobby view={view} />
            ) : filmBeat === null ? (
              <GameScreen view={view} />
            ) : (
              <FilmScreen beat={filmBeat} />
            )}
          </CutsceneStage>
        </>
      )}
    </RoomCommandsContext>
  )
}
