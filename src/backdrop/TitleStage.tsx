import type { ReactNode } from 'react'
import styles from './TitleStage.module.css'

const INTRO_TITLE_URL = '/intro-title.webp'

type TitleStageProps = {
  readonly children: ReactNode
  readonly titleClassName?: string
  readonly belowClassName?: string
}

export function TitleStage({ children, titleClassName, belowClassName }: TitleStageProps) {
  return (
    <div className={styles.stage}>
      <h1 className={[styles.title, titleClassName].filter(Boolean).join(' ')}>
        <img
          className={styles.art}
          src={INTRO_TITLE_URL}
          alt="Ma Sói Bịp Bợm"
          width={900}
          height={736}
        />
      </h1>
      <div className={[styles.below, belowClassName].filter(Boolean).join(' ')}>{children}</div>
    </div>
  )
}
