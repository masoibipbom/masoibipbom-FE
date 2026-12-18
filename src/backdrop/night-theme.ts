import { useEffect } from 'react'

export type NightTheme = {
  readonly claim: () => () => void
}

export function createNightTheme(apply: (on: boolean) => void): NightTheme {
  let holders = 0
  return {
    claim: () => {
      holders += 1
      apply(true)
      let released = false
      return () => {
        if (released) {
          return
        }
        released = true
        holders -= 1
        if (holders === 0) {
          apply(false)
        }
      }
    },
  }
}

const nightTheme = createNightTheme((on) => {
  const root = document.documentElement
  if (on) {
    root.dataset.backdrop = 'night'
  } else {
    delete root.dataset.backdrop
  }
})

export function useNightTheme(active: boolean): void {
  useEffect(() => {
    if (!active) {
      return
    }
    return nightTheme.claim()
  }, [active])
}
