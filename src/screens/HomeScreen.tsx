import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import { credentialStore, roomsApi } from '../app/services'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { Panel, Screen } from '../components/Screen'
import { httpFailureText } from '../lobby/messages'
import { checkNickname, nicknameProblemText, normalizeRoomCode } from '../lobby/validation'
import styles from './HomeScreen.module.css'

export function HomeScreen() {
  const navigate = useNavigate()
  const [nickname, setNickname] = useState('')
  const [nicknameError, setNicknameError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string | null>(null)

  async function createRoom(event: FormEvent) {
    event.preventDefault()
    const checked = checkNickname(nickname)
    if (!checked.ok) {
      setNicknameError(nicknameProblemText(checked.reason))
      return
    }
    if (!roomsApi) {
      return
    }
    setNicknameError(null)
    setCreating(true)
    const result = await roomsApi.createRoom(checked.nickname)
    setCreating(false)
    if (!result.ok) {
      setNicknameError(httpFailureText(result.failure))
      return
    }
    credentialStore.save(result.data.code, {
      playerId: result.data.player_id,
      token: result.data.token,
    })
    navigate(`/room/${result.data.code}`)
  }

  function joinRoom(event: FormEvent) {
    event.preventDefault()
    const normalized = normalizeRoomCode(code)
    if (!normalized) {
      setCodeError('Mã phòng gồm 6 chữ số.')
      return
    }
    setCodeError(null)
    navigate(`/join/${normalized}`)
  }

  return (
    <Screen>
      <header className={styles.brand}>
        <img className={styles.logo} src="/favicon-192.png" alt="" width={96} height={96} />
        <h1 className={styles.title}>Ma Sói Bịp Bợm</h1>
      </header>

      <Panel>
        <form className={styles.form} onSubmit={createRoom} noValidate>
          <h2 className={styles.heading}>Tạo phòng mới</h2>
          <Field
            label="Tên của bạn"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            error={nicknameError}
            autoComplete="nickname"
            enterKeyHint="go"
          />
          <Button type="submit" busy={creating}>
            {creating ? 'Đang tạo…' : 'Tạo phòng'}
          </Button>
        </form>
      </Panel>

      <Panel>
        <form className={styles.form} onSubmit={joinRoom} noValidate>
          <h2 className={styles.heading}>Vào phòng có sẵn</h2>
          <Field
            label="Mã phòng"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            error={codeError}
            inputMode="numeric"
            autoComplete="off"
            maxLength={7}
            enterKeyHint="go"
          />
          <Button type="submit" variant="secondary">
            Tiếp tục
          </Button>
        </form>
      </Panel>
    </Screen>
  )
}
