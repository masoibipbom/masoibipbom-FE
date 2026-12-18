import { Button } from '../components/Button'
import { SettingsButton } from '../app/SettingsButton'
import { useSound } from './sound-context'
import styles from './SoundToggle.module.css'

export function SoundToggle() {
  const { soundOn, setSound } = useSound()
  return (
    <Button
      variant="secondary"
      size="sm"
      className={styles.toggle}
      data-icon
      aria-pressed={soundOn}
      aria-label={soundOn ? 'Tắt tiếng' : 'Bật tiếng'}
      title={soundOn ? 'Tắt tiếng' : 'Bật tiếng'}
      onClick={() => setSound(!soundOn)}
    >
      {soundOn ? <SpeakerOnIcon /> : <SpeakerOffIcon />}
    </Button>
  )
}

export function CornerSoundToggle({ settings = true }: { readonly settings?: boolean }) {
  return (
    <div className={styles.corner}>
      <SoundToggle />
      {settings && <SettingsButton />}
    </div>
  )
}

function SpeakerOnIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6" />
      <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
    </svg>
  )
}

function SpeakerOffIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M16 9.5l5 5" />
      <path d="M21 9.5l-5 5" />
    </svg>
  )
}
