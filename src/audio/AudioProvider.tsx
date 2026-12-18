import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router'
import { incomingChatSeq } from '../chat/quick-chat'
import { useRoom } from '../store/room-store'
import { createAudioEngine } from './audio-engine'
import { AudioEngineContext, type Sound, SoundContext } from './sound-context'
import { musicTrackFor, screenTrack, sfxKindFor } from './sounds'
import { useVolumes } from './volume'

export function AudioProvider({ children }: { children: ReactNode }) {
  const [engine] = useState(createAudioEngine)
  const [soundOn, setSoundOn] = useState(false)
  const inRoom = useLocation().pathname.startsWith('/room/')
  const roomTrack = useRoom((state) =>
    musicTrackFor(state.view?.phase.kind, state.view?.phase.result?.winner),
  )
  const cutscenePlaying = useRoom((state) => state.cutscenes.length > 0)
  const incomingChat = useRoom((state) => incomingChatSeq(state, state.view?.you.player_id))
  const volumes = useVolumes((state) => state.volumes)
  const track = screenTrack(inRoom, roomTrack)
  const ducked = inRoom && cutscenePlaying

  useEffect(() => () => engine.dispose(), [engine])

  useEffect(() => {
    engine.setMusic(track, ducked)
  }, [engine, track, ducked])

  useEffect(() => {
    engine.setVolumes(volumes)
  }, [engine, volumes])

  useEffect(() => {
    if (inRoom && incomingChat !== null) {
      engine.playSfx('chat')
    }
  }, [engine, inRoom, incomingChat])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) {
        return
      }
      const button = target.closest('button')
      if (button === null || button.disabled) {
        return
      }
      engine.playSfx(sfxKindFor(button.dataset.variant))
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [engine])

  const setSound = useCallback(
    (on: boolean) => {
      setSoundOn(on)
      engine.setEnabled(on)
    },
    [engine],
  )

  const sound = useMemo<Sound>(() => ({ soundOn, setSound }), [soundOn, setSound])

  return (
    <AudioEngineContext value={engine}>
      <SoundContext value={sound}>{children}</SoundContext>
    </AudioEngineContext>
  )
}
