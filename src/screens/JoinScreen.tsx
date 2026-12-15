import { type FormEvent, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { credentialStore, roomsApi } from '../app/services'
import { CornerSoundToggle } from '../audio/SoundToggle'
import { Button } from '../components/Button'
import { ErrorText, Field } from '../components/Field'
import { Mascot } from '../components/Mascot'
import { Panel, Screen } from '../components/Screen'
import { httpFailureText, lookupMascot } from '../lobby/messages'
import { checkNickname, nicknameProblemText, normalizeRoomCode } from '../lobby/validation'
import type { HttpFailure } from '../net/http'
import type { RoomInfoResponse } from '../protocol/generated/RoomInfoResponse'
import styles from './JoinScreen.module.css'

type RoomLookup =
  | { readonly kind: 'loading' }
  | { readonly kind: 'found'; readonly info: RoomInfoResponse }
  | { readonly kind: 'failed'; readonly failure: HttpFailure }

export function JoinScreen() {
  const { code: rawCode = '' } = useParams()
  const code = normalizeRoomCode(rawCode)
  if (!code) {
    return (
      <Screen>
        <Panel>
          <div className={styles.failed}>
            <Mascot pose="lost" />
            <ErrorText>Mã phòng không hợp lệ.</ErrorText>
          </div>
          <Link className={styles.back} to="/">
            Về màn hình chính
          </Link>
        </Panel>
      </Screen>
    )
  }
  return <JoinRoom key={code} code={code} />
}

function JoinRoom({ code }: { code: string }) {
  const navigate = useNavigate()
  const [hasCredentials] = useState(() => credentialStore.load(code) !== null)
  const [lookup, setLookup] = useState<RoomLookup>({ kind: 'loading' })
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [joining, setJoining] = useState(false)

  useEffect(() => {
    if (hasCredentials || !roomsApi) {
      return
    }
    let active = true
    void roomsApi.getRoom(code).then((result) => {
      if (!active) {
        return
      }
      setLookup(
        result.ok
          ? { kind: 'found', info: result.data }
          : { kind: 'failed', failure: result.failure },
      )
    })
    return () => {
      active = false
    }
  }, [code, hasCredentials])

  if (hasCredentials) {
    return <Navigate to={`/room/${code}`} replace />
  }

  async function join(event: FormEvent) {
    event.preventDefault()
    const checked = checkNickname(nickname)
    if (!checked.ok) {
      setError(nicknameProblemText(checked.reason))
      return
    }
    if (!roomsApi) {
      return
    }
    setError(null)
    setJoining(true)
    const result = await roomsApi.joinRoom(code, checked.nickname)
    setJoining(false)
    if (!result.ok) {
      setError(httpFailureText(result.failure))
      return
    }
    credentialStore.save(code, { playerId: result.data.player_id, token: result.data.token })
    navigate(`/room/${code}`, { replace: true })
  }

  const info = lookup.kind === 'found' ? lookup.info : null
  const blocked =
    info === null
      ? null
      : info.status !== 'lobby'
        ? 'Phòng đang chơi, người mới chưa vào được.'
        : info.player_count >= info.max_players
          ? 'Phòng đã đủ người.'
          : null

  return (
    <Screen>
      <CornerSoundToggle />
      <Panel>
        <div className={styles.header}>
          <span className={styles.caption}>Phòng</span>
          <span className={styles.code}>{code}</span>
          {info && (
            <span className={styles.caption}>
              {info.player_count}/{info.max_players} người chơi
            </span>
          )}
        </div>

        {lookup.kind === 'loading' && <p className={styles.note}>Đang tìm phòng…</p>}
        {lookup.kind === 'failed' && (
          <div className={styles.failed}>
            <Mascot pose={lookupMascot(lookup.failure)} />
            <ErrorText>{httpFailureText(lookup.failure)}</ErrorText>
          </div>
        )}
        {blocked && <ErrorText>{blocked}</ErrorText>}

        {info && !blocked && (
          <form className={styles.form} onSubmit={join} noValidate>
            <Field
              label="Tên của bạn"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              error={error}
              autoComplete="nickname"
              enterKeyHint="go"
              autoFocus
            />
            <Button type="submit" busy={joining}>
              {joining ? 'Đang vào…' : 'Vào phòng'}
            </Button>
          </form>
        )}

        <Link className={styles.back} to="/">
          Về màn hình chính
        </Link>
      </Panel>
    </Screen>
  )
}
