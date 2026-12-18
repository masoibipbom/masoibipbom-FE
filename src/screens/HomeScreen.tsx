import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import { SettingsDialog } from '../app/SettingsButton'
import { credentialStore, roomsApi } from '../app/services'
import { CornerSoundToggle } from '../audio/SoundToggle'
import { TitleStage } from '../backdrop/TitleStage'
import { Button } from '../components/Button'
import { Dialog } from '../components/Dialog'
import { Field } from '../components/Field'
import { Heading } from '../components/Title'
import { httpFailureText } from '../lobby/messages'
import { checkNickname, nicknameProblemText, normalizeRoomCode } from '../lobby/validation'
import styles from './HomeScreen.module.css'

type MenuDialog = 'create' | 'join' | 'settings'

export function HomeScreen() {
  const navigate = useNavigate()
  const [dialog, setDialog] = useState<MenuDialog | null>(null)
  const close = () => setDialog(null)

  return (
    <main className={styles.home}>
      <CornerSoundToggle settings={false} />
      <TitleStage belowClassName={styles.below}>
        <nav className={styles.menu} aria-label="Menu chính">
          <MenuItem popup active={dialog === 'create'} onClick={() => setDialog('create')}>
            Tạo phòng
          </MenuItem>
          <MenuItem popup active={dialog === 'join'} onClick={() => setDialog('join')}>
            Vào phòng
          </MenuItem>
          <MenuItem onClick={() => navigate('/roles')}>Thư viện vai trò</MenuItem>
          <MenuItem popup active={dialog === 'settings'} onClick={() => setDialog('settings')}>
            Cài đặt
          </MenuItem>
        </nav>
      </TitleStage>

      <Dialog
        open={dialog === 'create'}
        label="Tạo phòng mới"
        className={styles.roomDialog}
        onClose={close}
      >
        <CreateRoomForm />
      </Dialog>
      <Dialog
        open={dialog === 'join'}
        label="Vào phòng có sẵn"
        className={styles.roomDialog}
        onClose={close}
      >
        <JoinRoomForm />
      </Dialog>
      <SettingsDialog open={dialog === 'settings'} onClose={close} />
    </main>
  )
}

type MenuItemProps = {
  readonly popup?: boolean
  readonly active?: boolean
  readonly onClick: () => void
  readonly children: string
}

function MenuItem({ popup = false, active = false, onClick, children }: MenuItemProps) {
  return (
    <button
      type="button"
      className={styles.item}
      data-active={active}
      aria-haspopup={popup ? 'dialog' : undefined}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

function CreateRoomForm() {
  const navigate = useNavigate()
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  async function createRoom(event: FormEvent) {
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
    setCreating(true)
    const result = await roomsApi.createRoom(checked.nickname)
    setCreating(false)
    if (!result.ok) {
      setError(httpFailureText(result.failure))
      return
    }
    credentialStore.save(result.data.code, {
      playerId: result.data.player_id,
      token: result.data.token,
    })
    navigate(`/room/${result.data.code}`)
  }

  return (
    <form className={styles.form} onSubmit={createRoom} noValidate>
      <Heading>Tạo phòng mới</Heading>
      <Field
        label="Tên của bạn"
        value={nickname}
        onChange={(event) => setNickname(event.target.value)}
        error={error}
        autoComplete="nickname"
        enterKeyHint="go"
      />
      <Button type="submit" busy={creating}>
        {creating ? 'Đang tạo…' : 'Tạo phòng'}
      </Button>
    </form>
  )
}

function JoinRoomForm() {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  function joinRoom(event: FormEvent) {
    event.preventDefault()
    const normalized = normalizeRoomCode(code)
    if (!normalized) {
      setError('Mã phòng gồm 6 chữ số.')
      return
    }
    setError(null)
    navigate(`/join/${normalized}`)
  }

  return (
    <form className={styles.form} onSubmit={joinRoom} noValidate>
      <Heading>Vào phòng có sẵn</Heading>
      <Field
        label="Mã phòng"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        error={error}
        inputMode="numeric"
        autoComplete="off"
        maxLength={7}
        enterKeyHint="go"
      />
      <Button type="submit" variant="secondary">
        Tiếp tục
      </Button>
    </form>
  )
}
