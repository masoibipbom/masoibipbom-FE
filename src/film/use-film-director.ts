import { useEffect, useLayoutEffect, useRef } from 'react'
import type { FilmView } from '../protocol/generated/FilmView'
import { useRoom } from '../store/room-store'
import { hasFilm } from './build-film'
import { playFilm, stopFilm } from './film-store'

export function useFilmDirector(): void {
  const film = useRoom((state) => state.film)
  const result = useRoom((state) => state.view?.phase.result ?? null)
  const curtainUp = useRoom(
    (state) => state.cutscenes.length === 0 && state.view?.phase.kind === 'game_over',
  )
  const premiered = useRef<FilmView | null>(null)

  useLayoutEffect(() => {
    if (film === null) {
      stopFilm()
      return
    }
    if (film.autoplay && curtainUp && premiered.current !== film.view && hasFilm(film.view)) {
      premiered.current = film.view
      playFilm(film.view, result)
    }
  }, [film, curtainUp, result])

  useEffect(() => stopFilm, [])
}
