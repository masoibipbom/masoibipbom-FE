import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAudioEngine } from '../audio/sound-context'
import { VOLUME_STEP, type VolumeKind, useVolumes } from '../audio/volume'
import { Button } from '../components/Button'
import { usePresence, useOverlayMotion } from '../components/motion'
import { Heading } from '../components/Title'
import { GRAPHICS_LEVELS, QUALITY_LABELS, qualityAt, useGraphics } from '../scene/graphics-quality'
import styles from './SettingsButton.module.css'

export function SettingsButton() {
  const [open, setOpen] = useState(false)
  const presence = usePresence(open)
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className={styles.toggle}
        aria-haspopup="dialog"
        aria-label="Cài đặt"
        title="Cài đặt"
        onClick={() => setOpen(true)}
      >
        <GearIcon />
      </Button>
      {presence.mounted &&
        createPortal(
          <SettingsDialog
            closing={presence.closing}
            onClose={() => setOpen(false)}
            onExited={presence.exited}
          />,
          document.body,
        )}
    </>
  )
}

type DialogProps = {
  readonly closing: boolean
  readonly onClose: () => void
  readonly onExited: () => void
}

function notchAt(step: number, last: number): string {
  return `calc(var(--node-pad) + (100% - 2 * var(--node-pad)) * ${step / last})`
}

function nodeClass(step: number, index: number): string | undefined {
  if (step === index) {
    return `${styles.node} ${styles.nodeCurrent}`
  }
  return step < index ? `${styles.node} ${styles.nodePassed}` : styles.node
}

function SettingsDialog({ closing, onClose, onExited }: DialogProps) {
  const { overlay, panel } = useOverlayMotion(closing, onExited)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      ref={overlay}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt"
      data-closing={closing}
      onClick={onClose}
    >
      <div ref={panel} className={styles.panel} onClick={(event) => event.stopPropagation()}>
        <Heading>Cài đặt</Heading>

        <section className={styles.group}>
          <h3 className={styles.legend}>Âm lượng</h3>
          <VolumeSlider kind="music" label="Nhạc" />
          <VolumeSlider kind="sfx" label="Hiệu ứng" />
        </section>

        <section className={styles.group}>
          <h3 className={styles.legend}>Đồ họa</h3>
          <GraphicsSlider />
        </section>

        <Button variant="primary" onClick={onClose}>
          Xong
        </Button>
      </div>
    </div>
  )
}

function GraphicsSlider() {
  const id = useId()
  const quality = useGraphics((state) => state.quality)
  const setQuality = useGraphics((state) => state.setQuality)
  const last = GRAPHICS_LEVELS.length - 1
  const index = GRAPHICS_LEVELS.indexOf(quality)

  return (
    <div className={`${styles.slider} ${styles.graphics}`}>
      <label className={styles.sliderLabel} htmlFor={id}>
        <span>Chất lượng</span>
        <span className={styles.value}>{QUALITY_LABELS[quality]}</span>
      </label>
      <div className={styles.stepped}>
        <div className={styles.rail} aria-hidden>
          <span
            className={styles.railFill}
            style={{ width: `calc((100% - 2 * var(--node-pad)) * ${index / last})` }}
          />
          {GRAPHICS_LEVELS.map((level, step) => (
            <span
              key={level}
              className={nodeClass(step, index)}
              style={{ left: notchAt(step, last) }}
            />
          ))}
        </div>
        <input
          id={id}
          className={styles.stepRange}
          type="range"
          min={0}
          max={last}
          step={1}
          value={index}
          aria-valuetext={QUALITY_LABELS[quality]}
          onChange={(event) => setQuality(qualityAt(event.currentTarget.valueAsNumber))}
        />
      </div>
      <div className={styles.notches} aria-hidden>
        {GRAPHICS_LEVELS.map((level, step) => (
          <span
            key={level}
            className={level === quality ? `${styles.notch} ${styles.current}` : styles.notch}
            data-edge={step === 0 ? 'start' : step === last ? 'end' : undefined}
            style={{ left: notchAt(step, last) }}
          >
            {QUALITY_LABELS[level]}
          </span>
        ))}
      </div>
    </div>
  )
}

type SliderProps = {
  readonly kind: VolumeKind
  readonly label: string
}

function VolumeSlider({ kind, label }: SliderProps) {
  const id = useId()
  const value = useVolumes((state) => state.volumes[kind])
  const setVolume = useVolumes((state) => state.setVolume)
  const engine = useAudioEngine()
  const percent = Math.round(value * 100)

  function preview() {
    if (kind === 'sfx') {
      engine.playSfx('tap')
    }
  }

  return (
    <div className={styles.slider}>
      <label className={styles.sliderLabel} htmlFor={id}>
        <span>{label}</span>
        <span className={styles.value}>{percent === 0 ? 'Tắt' : `${percent}%`}</span>
      </label>
      <input
        id={id}
        className={styles.range}
        type="range"
        min={0}
        max={1}
        step={VOLUME_STEP}
        value={value}
        aria-valuetext={percent === 0 ? 'Tắt' : `${percent} phần trăm`}
        style={{ '--fill': `${percent}%` }}
        onChange={(event) => setVolume(kind, event.currentTarget.valueAsNumber)}
        onPointerUp={preview}
        onKeyUp={preview}
      />
    </div>
  )
}

function GearIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5" />
      <circle cx="12" cy="12" r="6.6" />
    </svg>
  )
}
