import { type ReactNode, useState } from 'react'
import { type Location, useLocation } from 'react-router'
import { usePageExit } from '../components/motion'
import styles from './PageTransition.module.css'

type PageTransitionProps = {
  readonly children: (location: Location) => ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation()
  const [shown, setShown] = useState(location)
  const leaving = location.pathname !== shown.pathname
  const page = usePageExit(leaving, () => setShown(location))

  return (
    <div ref={page} className={styles.page} inert={leaving}>
      {children(leaving ? shown : location)}
    </div>
  )
}
