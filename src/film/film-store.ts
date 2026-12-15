import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import type { FilmPlayer } from '../protocol/generated/FilmPlayer'
import type { FilmView } from '../protocol/generated/FilmView'
import type { ResultView } from '../protocol/generated/ResultView'
import { type FilmBeat, buildFilm } from './build-film'

export type FilmState = {
  readonly cast: readonly FilmPlayer[]
  readonly beats: readonly FilmBeat[]
  readonly index: number
}

const IDLE: FilmState = { cast: [], beats: [], index: 0 }

export const filmStore = createStore<FilmState>()(() => IDLE)

export function playFilm(film: FilmView, result: ResultView | null): void {
  filmStore.setState({ cast: film.players, beats: buildFilm(film, result), index: 0 })
}

export function stopFilm(): void {
  filmStore.setState(IDLE, true)
}

export function nextBeat(): void {
  const { beats, index } = filmStore.getState()
  if (index + 1 < beats.length) {
    filmStore.setState({ index: index + 1 })
  } else {
    stopFilm()
  }
}

export function currentBeat(state: FilmState): FilmBeat | null {
  return state.beats[state.index] ?? null
}

export function useFilm<T>(selector: (state: FilmState) => T): T {
  return useStore(filmStore, selector)
}

export function useFilmBeat(): FilmBeat | null {
  return useFilm(currentBeat)
}
