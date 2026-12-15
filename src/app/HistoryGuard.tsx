import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { ensureGuardEntry, guardHistory } from './history-guard'

export function HistoryGuard() {
  const { key } = useLocation()

  useEffect(() => {
    ensureGuardEntry(window.history, window.location.href)
  }, [key])

  useEffect(() => guardHistory(window), [])

  return null
}
