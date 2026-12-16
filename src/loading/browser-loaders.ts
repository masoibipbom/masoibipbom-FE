import type { AssetLoaders } from './preload'
import styles from './preload.module.css'

const FONTS = [
  "600 1em 'Grenze Gotisch'",
  "500 1em 'Alegreya SC'",
  "700 1em 'Cormorant Unicase'",
  "400 1em 'Philosopher'",
  "700 1em 'Philosopher'",
]
const FONT_SAMPLE = 'Ma Sói Bịp Bợm ẮẰẲẴẶ ữựừ'
const kept = new Map<string, HTMLVideoElement>()
let holder: HTMLDivElement | null = null

function videoHolder(): HTMLDivElement {
  if (!holder) {
    holder = document.createElement('div')
    holder.className = styles.holder ?? ''
    holder.setAttribute('aria-hidden', 'true')
    document.body.append(holder)
  }
  return holder
}

function loadVideo(url: string): Promise<void> {
  const existing = kept.get(url)
  if (existing && existing.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
    return Promise.resolve()
  }
  const video = existing ?? document.createElement('video')
  return new Promise((resolve) => {
    const finish = () => {
      video.removeEventListener('canplaythrough', finish)
      video.removeEventListener('error', finish)
      resolve()
    }
    video.addEventListener('canplaythrough', finish)
    video.addEventListener('error', finish)
    if (!existing) {
      video.muted = true
      video.playsInline = true
      video.preload = 'auto'
      video.src = url
      kept.set(url, video)
      videoHolder().append(video)
    }
    video.load()
  })
}

export const browserLoaders: AssetLoaders = {
  fonts: () => Promise.all(FONTS.map((font) => document.fonts.load(font, FONT_SAMPLE))),
  file: (url) => fetch(url).then((response) => response.arrayBuffer()),
  video: loadVideo,
}
