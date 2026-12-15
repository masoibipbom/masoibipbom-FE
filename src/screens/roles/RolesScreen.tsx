import { useNavigate } from 'react-router'
import { SoundToggle } from '../../audio/SoundToggle'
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
        <Button variant="ghost" onClick={() => navigate('/')}>
          Về màn hình chính
        </Button>
        <SoundToggle />
      </nav>
      <Title>Thư viện vai trò</Title>
      <Panel className={styles.library}>
        <p className={styles.hint}>Chạm một lá để xem phe, cách thắng và luật của vai.</p>
        <RoleLibrary />
      </Panel>
    </Screen>
  )
}
