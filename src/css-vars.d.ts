import 'react'

declare module 'react' {
  interface CSSProperties {
    '--fill'?: string
    '--slide-fade'?: string
    '--slide-zoom'?: string
    '--slide-scale'?: number
  }
}
