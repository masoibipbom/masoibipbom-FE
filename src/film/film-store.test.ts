import { afterEach, describe, expect, it } from 'vitest'
import type { FilmView } from '../protocol/generated/FilmView'
import { currentBeat, filmStore, nextBeat, playFilm, stopFilm } from './film-store'

const FILM: FilmView = {
  players: [{ id: 'a', nickname: 'An', seat: 0, role: 'werewolf' }],
  entries: [{ kind: 'vote', day: 1, votes: {}, lynched: null, powers_lost: false, deaths: [] }],
  secret_mode: null,
}

afterEach(stopFilm)

describe('film store', () => {
  it('chiếu hết cảnh thì tự đóng, xem lại thì chiếu từ đầu', () => {
    playFilm(FILM, null)
    const total = filmStore.getState().beats.length
    for (let shown = 1; shown < total; shown += 1) {
      nextBeat()
    }
    expect(currentBeat(filmStore.getState())?.chapter).toBe('Kết cục')
    nextBeat()
    expect(currentBeat(filmStore.getState())).toBeNull()

    playFilm(FILM, null)
    expect(filmStore.getState().index).toBe(0)
    expect(currentBeat(filmStore.getState())?.caption).toBe('Sói của ván này: An.')
  })

  it('bỏ qua thì đóng ngay', () => {
    playFilm(FILM, null)
    stopFilm()
    expect(currentBeat(filmStore.getState())).toBeNull()
  })
})
