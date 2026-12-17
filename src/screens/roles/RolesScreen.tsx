import { useNavigate } from 'react-router'
import { SoundToggle } from '../../audio/SoundToggle'
import { SettingsButton } from '../../app/SettingsButton'
import { Button } from '../../components/Button'
import { Panel, Screen } from '../../components/Screen'
import { Title } from '../../components/Title'
import { RoleLibrary } from './RoleLibrary'
import styles from './RoleLibrary.module.css'

export function RolesScreen() {
  const navigate = useNavigate()
  return (
    <Screen>
      <nav className={styles.bar} aria-label="Điều hướng">
        <Button variant="secondary" size="sm" className={styles.home} onClick={() => navigate('/')}>
          <BackIcon />
          Về màn hình chính
        </Button>
        <div className={styles.toggles}>
          <SoundToggle />
          <SettingsButton />
        </div>
      </nav>
      <Title>Thư viện vai trò</Title>
      <Panel className={styles.library}>
        <p className={styles.hint}>Chạm một lá để xem phe, cách thắng và luật của vai.</p>
        <RoleLibrary />
      </Panel>
    </Screen>
  )
}

function BackIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  )
}
