import { lazy, Suspense } from 'react'
import type { RoleCard3DProps } from './RoleCard3D'
import styles from './RoleCard3D.module.css'

const RoleCard3D = lazy(() =>
  import('./RoleCard3D').then((module) => ({ default: module.RoleCard3D })),
)

export function LazyRoleCard3D(props: RoleCard3DProps) {
  return (
    <Suspense fallback={<div className={styles.stage} aria-hidden="true" />}>
      <RoleCard3D {...props} />
    </Suspense>
  )
}
