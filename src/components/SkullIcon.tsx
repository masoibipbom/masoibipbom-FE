import styles from './SkullIcon.module.css'

const SKULL =
  'M12 2C6.9 2 3 5.7 3 10.4c0 2.9 1.4 5.2 3.5 6.6v3A1.5 1.5 0 0 0 8 21.5h8a1.5 1.5 0 0 0 1.5-1.5v-3c2.1-1.4 3.5-3.7 3.5-6.6C21 5.7 17.1 2 12 2Z' +
  'M8.4 8.8a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z' +
  'M15.6 8.8a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z' +
  'M12 13.8l-1.4 2.6h2.8Z' +
  'M9.6 18.6h1.1v2.9H9.6Z' +
  'M13.3 18.6h1.1v2.9h-1.1Z'

export function SkullIcon() {
  return (
    <svg className={styles.skull} viewBox="0 0 24 24" role="img" aria-label="Đã chết">
      <path fillRule="evenodd" d={SKULL} />
    </svg>
  )
}
