import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CHAT_PHRASES, CHAT_TEXT } from '../../chat/phrases'
import { CHAT_COOLDOWN_MS, canChat, coversGathering, panelTop } from '../../chat/quick-chat'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/Field'
import { Panel } from '../../components/Screen'
import { useOverlayMotion, usePresence } from '../../components/motion'
import type { ChatPhrase } from '../../protocol/generated/ChatPhrase'
import type { StateView } from '../../protocol/generated/StateView'
import { ChatFeed } from './ChatFeed'
import { useCommand } from './room-commands'
import styles from './QuickChat.module.css'

const PANEL_GAP_PX = 10

function useSheetCovers(edge: RefObject<HTMLDivElement | null>): boolean {
  const [covers, setCovers] = useState(false)

  useLayoutEffect(() => {
    const element = edge.current
    const sheet = element?.parentElement
    if (!element || !sheet) {
      return
    }
    const measure = () =>
      setCovers(coversGathering(element.getBoundingClientRect().top, window.innerHeight))
    const observer = new ResizeObserver(measure)
    observer.observe(sheet)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [edge])

  return covers
}

export function QuickChat({ view, hidden }: { view: StateView; hidden: boolean }) {
  const edge = useRef<HTMLDivElement>(null)
  const covers = useSheetCovers(edge)
  return (
    <div ref={edge} className={styles.edge}>
      {covers && <ChatFeed players={view.players} />}
      {canChat(view) && <ChatLauncher hidden={hidden} />}
    </div>
  )
}

function ChatLauncher({ hidden }: { hidden: boolean }) {
  const launcher = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [coolingDown, setCoolingDown] = useState(false)
  const presence = usePresence(open)

  useEffect(() => {
    if (!coolingDown) {
      return
    }
    const timer = window.setTimeout(() => setCoolingDown(false), CHAT_COOLDOWN_MS)
    return () => window.clearTimeout(timer)
  }, [coolingDown])

  function sent() {
    setOpen(false)
    setCoolingDown(true)
  }

  return (
    <div ref={launcher} className={styles.launcher} data-hidden={hidden} inert={hidden}>
      <Button
        variant="secondary"
        size="sm"
        className={styles.toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Chat mẫu"
        title="Chat mẫu"
        disabled={coolingDown}
        onClick={() => setOpen(true)}
      >
        <ChatIcon />
      </Button>
      {presence.mounted &&
        createPortal(
          <ChatPanel
            launcher={launcher}
            closing={presence.closing}
            onClose={() => setOpen(false)}
            onSent={sent}
            onExited={presence.exited}
          />,
          document.body,
        )}
    </div>
  )
}

type ChatPanelProps = {
  readonly launcher: RefObject<HTMLDivElement | null>
  readonly closing: boolean
  readonly onClose: () => void
  readonly onSent: () => void
  readonly onExited: () => void
}

function ChatPanel({ launcher, closing, onClose, onSent, onExited }: ChatPanelProps) {
  const { send, pending, error } = useCommand()
  const { overlay, panel } = useOverlayMotion(closing, onExited)

  useLayoutEffect(() => {
    const place = () => {
      if (!panel.current || !overlay.current || !launcher.current) {
        return
      }
      const top = panelTop({
        viewportHeight: overlay.current.clientHeight,
        anchorTop: launcher.current.getBoundingClientRect().top,
        panelHeight: panel.current.offsetHeight,
        gap: PANEL_GAP_PX,
        topMargin: PANEL_GAP_PX,
      })
      panel.current.style.top = `${top}px`
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [launcher, overlay, panel, error])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  async function choose(phrase: ChatPhrase) {
    if (await send({ type: 'chat', data: { phrase } })) {
      onSent()
    }
  }

  return (
    <div
      ref={overlay}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Chọn câu chat"
      data-closing={closing}
      onClick={onClose}
    >
      <div ref={panel} className={styles.placement} onClick={(event) => event.stopPropagation()}>
        <Panel>
          <div className={styles.phrases}>
            {CHAT_PHRASES.map((phrase) => (
              <Button
                key={phrase}
                variant="secondary"
                size="sm"
                className={styles.phrase}
                disabled={pending || closing}
                onClick={() => void choose(phrase)}
              >
                {CHAT_TEXT[phrase]}
              </Button>
            ))}
          </div>
          <ErrorText>{error}</ErrorText>
        </Panel>
      </div>
    </div>
  )
}

function ChatIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
      <path d="M4 5h16v11H11l-5 4v-4H4z" />
      <path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" />
    </svg>
  )
}
