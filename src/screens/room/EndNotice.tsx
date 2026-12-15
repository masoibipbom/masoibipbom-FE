import { useNavigate } from 'react-router'
import { Button } from '../../components/Button'
import { Mascot } from '../../components/Mascot'
import { Panel, Screen } from '../../components/Screen'
import { Heading } from '../../components/Title'
import { endNoticeText } from '../../lobby/messages'
import type { ConnectionEnd } from '../../protocol/constants'
import styles from './EndNotice.module.css'

type EndNoticeProps = {
  readonly end: ConnectionEnd
  readonly code: string
  readonly onReconnect: () => void
}

export function EndNotice({ end, code, onReconnect }: EndNoticeProps) {
  const navigate = useNavigate()
  const text = endNoticeText(end)

  const primary = (() => {
    switch (text.action) {
      case 'rejoin':
        return { label: 'Vào lại phòng', run: () => navigate(`/join/${code}`, { replace: true }) }
      case 'reconnect':
        return { label: 'Dùng ở máy này', run: onReconnect }
      case 'reload':
        return { label: 'Tải lại trang', run: () => window.location.reload() }
      case 'home':
        return { label: 'Về màn hình chính', run: () => navigate('/', { replace: true }) }
    }
  })()

  return (
    <Screen>
      <Panel className={styles.panel}>
        {text.mascot && <Mascot pose={text.mascot} />}
        <Heading className={styles.title}>{text.title}</Heading>
        {text.body && <p className={styles.body}>{text.body}</p>}
        <div className={styles.actions}>
          <Button onClick={primary.run}>{primary.label}</Button>
          {text.action !== 'home' && (
            <Button variant="ghost" onClick={() => navigate('/', { replace: true })}>
              Về màn hình chính
            </Button>
          )}
        </div>
      </Panel>
    </Screen>
  )
}
