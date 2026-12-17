import {
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { credentialStore, roomsApi } from '../app/services'
import { Button } from '../components/Button'
import { ErrorText } from '../components/Field'
import { usePresence, useOverlayMotion } from '../components/motion'
import { Heading } from '../components/Title'
import {
  type CropView,
  FACE_ASPECT,
  FACE_CORNER_CSS,
  FACE_HEIGHT_PX,
  FACE_WIDTH_PX,
  MAX_ZOOM,
  type Point,
  type Size,
  clampView,
  coverScale,
  faceTransform,
  initialView,
  pivotView,
  rotateView,
  wrapRotation,
  zoomView,
} from './crop'
import { encodeFace } from './encode'
import { FACE_TEXT, faceFailureText } from './face-messages'
import { useFaceUrl } from './face-store'
import styles from './FaceButton.module.css'

type FaceButtonProps = {
  readonly code: string
  readonly youId: string
}

export function FaceButton({ code, youId }: FaceButtonProps) {
  const [open, setOpen] = useState(false)
  const presence = usePresence(open)
  const face = useFaceUrl(youId)
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className={styles.toggle}
        aria-haspopup="dialog"
        aria-label="Ảnh mặt của bạn"
        title="Ảnh mặt của bạn"
        onClick={() => setOpen(true)}
      >
        {face === null ? (
          <FaceIcon />
        ) : (
          <img className={styles.thumb} src={face} alt="" draggable={false} />
        )}
      </Button>
      {presence.mounted &&
        createPortal(
          <FaceDialog
            code={code}
            face={face}
            closing={presence.closing}
            onClose={() => setOpen(false)}
            onExited={presence.exited}
          />,
          document.body,
        )}
    </>
  )
}

type Picked = {
  readonly image: HTMLImageElement
  readonly url: string
  readonly size: Size
}

type DialogProps = {
  readonly code: string
  readonly face: string | null
  readonly closing: boolean
  readonly onClose: () => void
  readonly onExited: () => void
}

function FaceDialog({ code, face, closing, onClose, onExited }: DialogProps) {
  const { overlay, panel } = useOverlayMotion(closing, onExited)
  const input = useRef<HTMLInputElement>(null)
  const [picked, setPicked] = useState<Picked | null>(null)
  const [view, setView] = useState<CropView | null>(null)
  const [frame, setFrame] = useState<Size | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const zoomId = useId()
  const rotateId = useId()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (!picked) {
      return
    }
    return () => URL.revokeObjectURL(picked.url)
  }, [picked])

  async function pick(file: File | undefined) {
    if (!file) {
      return
    }
    setError(null)
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.decoding = 'async'
    image.src = url
    try {
      await image.decode()
    } catch {
      URL.revokeObjectURL(url)
      setError(FACE_TEXT.unreadable)
      return
    }
    if (image.naturalWidth === 0 || image.naturalHeight === 0) {
      URL.revokeObjectURL(url)
      setError(FACE_TEXT.unreadable)
      return
    }
    setView(null)
    setPicked({ image, url, size: { width: image.naturalWidth, height: image.naturalHeight } })
  }

  function chooseFile() {
    if (input.current) {
      input.current.value = ''
      input.current.click()
    }
  }

  async function save() {
    const credentials = credentialStore.load(code)
    if (!picked || !view || !frame || !roomsApi || !credentials) {
      setError(FACE_TEXT.noRoom)
      return
    }
    setBusy(true)
    setError(null)
    const photo = await encodeFace(
      picked.image,
      faceTransform(view, picked.size, frame, { width: FACE_WIDTH_PX, height: FACE_HEIGHT_PX }),
    )
    if (!photo) {
      setBusy(false)
      setError(FACE_TEXT.tooLarge)
      return
    }
    const result = await roomsApi.uploadFace(code, credentials.token, photo)
    setBusy(false)
    if (result.ok) {
      onClose()
    } else {
      setError(faceFailureText(result.failure))
    }
  }

  async function remove() {
    const credentials = credentialStore.load(code)
    if (!roomsApi || !credentials) {
      setError(FACE_TEXT.noRoom)
      return
    }
    setBusy(true)
    setError(null)
    const result = await roomsApi.deleteFace(code, credentials.token)
    setBusy(false)
    if (!result.ok) {
      setError(faceFailureText(result.failure))
    }
  }

  const least = picked && frame ? coverScale(picked.size, frame, view?.rotation ?? 0) : 1
  const degrees = view ? Math.round((view.rotation * 180) / Math.PI) : 0

  return (
    <div
      ref={overlay}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Ảnh mặt của bạn"
      data-closing={closing}
      onClick={onClose}
    >
      <div ref={panel} className={styles.panel} onClick={(event) => event.stopPropagation()}>
        <Heading>Ảnh mặt</Heading>
        <p className={styles.hint}>
          {picked
            ? 'Kéo, chụm hoặc vặn hai ngón để đưa khuôn mặt vào giữa khung.'
            : 'Mặt nhân vật của bạn trong làng sẽ là ảnh này. Ảnh chỉ lưu tạm trên server tới khi phòng đóng.'}
        </p>

        <input
          ref={input}
          className={styles.file}
          type="file"
          accept="image/*"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => void pick(event.currentTarget.files?.[0])}
        />

        {picked ? (
          <>
            <CropStage
              picked={picked}
              view={view}
              onFrame={(size) => {
                setFrame(size)
                setView((current) =>
                  current ? clampView(current, picked.size, size) : initialView(picked.size, size),
                )
              }}
              onView={setView}
              frame={frame}
            />
            {view && frame && (
              <div className={styles.sliders}>
                <label htmlFor={zoomId}>Phóng to</label>
                <input
                  id={zoomId}
                  className={styles.range}
                  type="range"
                  min={least}
                  max={least * MAX_ZOOM}
                  step={least / 50}
                  value={view.scale}
                  onChange={(event) =>
                    setView(
                      zoomView(
                        view,
                        event.currentTarget.valueAsNumber,
                        { x: 0, y: 0 },
                        picked.size,
                        frame,
                      ),
                    )
                  }
                />
                <span className={styles.value} aria-hidden="true">
                  {(view.scale / least).toFixed(1)}×
                </span>
                <label htmlFor={rotateId}>Xoay</label>
                <input
                  id={rotateId}
                  className={styles.range}
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={degrees}
                  aria-valuetext={`${degrees} độ`}
                  onChange={(event) =>
                    setView(
                      rotateView(
                        view,
                        (event.currentTarget.valueAsNumber * Math.PI) / 180,
                        { x: 0, y: 0 },
                        picked.size,
                        frame,
                      ),
                    )
                  }
                />
                <span className={styles.value} aria-hidden="true">
                  {degrees}°
                </span>
              </div>
            )}
            <div className={styles.actions}>
              <Button
                variant="secondary"
                className={styles.iconAction}
                aria-label="Chọn ảnh khác"
                title="Chọn ảnh khác"
                disabled={busy}
                onClick={chooseFile}
              >
                <PhotoIcon />
              </Button>
              <Button
                className={styles.iconAction}
                aria-label="Lưu ảnh"
                title="Lưu ảnh"
                busy={busy}
                disabled={!view}
                onClick={() => void save()}
              >
                <SaveIcon />
              </Button>
            </div>
          </>
        ) : (
          <>
            <div
              className={styles.current}
              style={{ aspectRatio: `${FACE_ASPECT}`, borderRadius: FACE_CORNER_CSS }}
            >
              {face === null ? (
                <span className={styles.empty}>
                  <FaceIcon />
                </span>
              ) : (
                <img src={face} alt="Ảnh mặt hiện tại" draggable={false} />
              )}
            </div>
            <div className={styles.actions}>
              {face !== null && (
                <Button variant="danger" busy={busy} onClick={() => void remove()}>
                  Xóa ảnh
                </Button>
              )}
              <Button disabled={busy} onClick={chooseFile}>
                {face === null ? 'Chọn ảnh' : 'Đổi ảnh'}
              </Button>
            </div>
          </>
        )}

        <ErrorText>{error}</ErrorText>
        <Button variant="secondary" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </div>
  )
}

type StageProps = {
  readonly picked: Picked
  readonly view: CropView | null
  readonly frame: Size | null
  readonly onFrame: (size: Size) => void
  readonly onView: (view: CropView) => void
}

type Touch = Point

function center(points: readonly Touch[]): Touch {
  const sum = points.reduce((total, point) => ({ x: total.x + point.x, y: total.y + point.y }), {
    x: 0,
    y: 0,
  })
  return { x: sum.x / points.length, y: sum.y / points.length }
}

function spread(points: readonly Touch[]): number {
  const [first, second] = points
  return first && second ? Math.hypot(first.x - second.x, first.y - second.y) : 0
}

function heading(points: readonly Touch[]): number | null {
  const [first, second] = points
  return first && second ? Math.atan2(second.y - first.y, second.x - first.x) : null
}

function CropStage({ picked, view, frame, onFrame, onView }: StageProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const touches = useRef(new Map<number, Touch>())
  const latest = useRef(view)
  const measured = useEffectEvent(onFrame)

  useLayoutEffect(() => {
    latest.current = view
  }, [view])

  useLayoutEffect(() => {
    const element = frameRef.current
    if (!element) {
      return
    }
    const measure = () => {
      const box = element.getBoundingClientRect()
      if (box.width > 0 && box.height > 0) {
        measured({ width: box.width, height: box.height })
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [picked])

  function relative(event: { clientX: number; clientY: number }): Touch {
    const box = stageRef.current?.getBoundingClientRect()
    if (!box) {
      return { x: 0, y: 0 }
    }
    return {
      x: event.clientX - box.left - box.width / 2,
      y: event.clientY - box.top - box.height / 2,
    }
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    touches.current.set(event.pointerId, relative(event))
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const current = latest.current
    const previous = touches.current.get(event.pointerId)
    if (!previous || !current || !frame) {
      return
    }
    const before = [...touches.current.values()]
    touches.current.set(event.pointerId, relative(event))
    const after = [...touches.current.values()]
    const from = center(before)
    const to = center(after)
    const panned = { ...current, x: current.x + to.x - from.x, y: current.y + to.y - from.y }
    const ratio = after.length > 1 && spread(before) > 0 ? spread(after) / spread(before) : 1
    const start = heading(before)
    const end = heading(after)
    const turn = start === null || end === null ? 0 : wrapRotation(end - start)
    const next = pivotView(
      panned,
      panned.scale * ratio,
      panned.rotation + turn,
      to,
      picked.size,
      frame,
    )
    latest.current = next
    onView(next)
  }

  function onPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    touches.current.delete(event.pointerId)
  }

  function onWheel(event: ReactWheelEvent<HTMLDivElement>) {
    const current = latest.current
    if (!current || !frame) {
      return
    }
    const next = zoomView(
      current,
      current.scale * Math.exp(-event.deltaY / 400),
      relative(event),
      picked.size,
      frame,
    )
    latest.current = next
    onView(next)
  }

  const imageStyle = view
    ? {
        width: `${picked.size.width * view.scale}px`,
        height: `${picked.size.height * view.scale}px`,
        transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px) rotate(${view.rotation}rad)`,
      }
    : { visibility: 'hidden' as const }

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onWheel={onWheel}
    >
      <img className={styles.photo} src={picked.url} alt="" draggable={false} style={imageStyle} />
      <div
        ref={frameRef}
        className={styles.frame}
        style={{ aspectRatio: `${FACE_ASPECT}`, borderRadius: FACE_CORNER_CSS }}
        aria-hidden="true"
      />
    </div>
  )
}

function PhotoIcon() {
  return (
    <svg className={styles.actionIcon} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M3.5 17.5l5-5 4 4 2.5-2.5 5.5 5" />
    </svg>
  )
}

function SaveIcon() {
  return (
    <svg className={styles.actionIcon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

function FaceIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="8" ry="9" />
      <circle cx="9" cy="10.5" r="0.6" />
      <circle cx="15" cy="10.5" r="0.6" />
      <path d="M9 15c1.6 1.4 4.4 1.4 6 0" />
    </svg>
  )
}
