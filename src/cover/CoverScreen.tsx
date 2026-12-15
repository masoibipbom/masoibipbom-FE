import { useEffect, useState } from 'react'
import { Title } from '../components/Title'
import { COVER_FADE_MS, COVER_URL } from './cover'
import styles from './CoverScreen.module.css'

type CoverScreenProps = {
  readonly closing: boolean
  readonly onEnter: () => void
  readonly onExited: () => void
}

export function CoverScreen({ closing, onEnter, onExited }: CoverScreenProps) {
  const [art, setArt] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    if (!closing) {
      return
    }
    const timer = window.setTimeout(onExited, COVER_FADE_MS)
    return () => window.clearTimeout(timer)
  }, [closing, onExited])

  return (
    <section
      className={styles.cover}
      data-closing={closing}
      style={{ transitionDuration: `${COVER_FADE_MS}ms` }}
      aria-label="Bìa trò chơi"
    >
      {art !== 'failed' && (
        <img
          className={styles.art}
          data-ready={art === 'ready'}
          src={COVER_URL}
          alt=""
          fetchPriority="high"
          onLoad={() => setArt('ready')}
          onError={() => setArt('failed')}
        />
      )}
      <Title className={styles.title}>Ma Sói Bịp Bợm</Title>
      {art === 'failed' && (
        <img className={styles.logo} src="/logo.png" alt="" width={288} height={288} />
      )}
      <button type="button" className={styles.enter} disabled={closing} onClick={onEnter}>
        <span className={styles.hint}>Chạm để vào làng</span>
      </button>
    </section>
  )
}
