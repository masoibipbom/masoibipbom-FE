import { describe, expect, it } from 'vitest'
import {
  MUSIC_DUCK,
  MUSIC_TRACKS,
  MUSIC_VOLUME,
  SFX_TONES,
  musicLevel,
  musicTrackFor,
  sfxKindFor,
  screenTrack,
  startsFromBeginning,
} from './sounds'

describe('tiếng bấm', () => {
  it('chọn tiếng theo kiểu nút', () => {
    expect(sfxKindFor('primary')).toBe('confirm')
    expect(sfxKindFor('danger')).toBe('danger')
    expect(sfxKindFor('secondary')).toBe('tap')
    expect(sfxKindFor(undefined)).toBe('tap')
  })

  it('mọi tiếng đều ngắn và nhỏ', () => {
    for (const tones of Object.values(SFX_TONES)) {
      expect(tones.length).toBeGreaterThan(0)
      for (const tone of tones) {
        expect(tone.durationSecs).toBeLessThanOrEqual(0.25)
        expect(tone.gain).toBeLessThanOrEqual(0.2)
      }
    }
  })
})

describe('musicTrackFor', () => {
  it('phòng chờ phát nhạc menu, đêm và ngày theo pha', () => {
    expect(musicTrackFor('lobby', null)).toBe('room')
    expect(musicTrackFor(undefined, null)).toBe('room')
    expect(musicTrackFor('role_reveal', null)).toBe('night')
    expect(musicTrackFor('night', null)).toBe('night')
    expect(musicTrackFor('discussion', null)).toBe('day')
    expect(musicTrackFor('vote', null)).toBe('day')
  })

  it('hết ván phát nhạc của phe thắng, không ai thắng thì nhạc ngày', () => {
    expect(musicTrackFor('game_over', 'village')).toBe('win_village')
    expect(musicTrackFor('game_over', 'werewolves')).toBe('win_werewolves')
    expect(musicTrackFor('game_over', 'lovers')).toBe('win_lovers')
    expect(musicTrackFor('game_over', 'fool')).toBe('win_fool')
    expect(musicTrackFor('game_over', 'piper')).toBe('win_fool')
    expect(musicTrackFor('game_over', 'headhunter')).toBe('win_fool')
    expect(musicTrackFor('game_over', null)).toBe('day')
  })

  it('trỏ đúng file anh trai đặt trong public/music', () => {
    expect(MUSIC_TRACKS.loading).toBe('/music/loading.mp3')
    expect(MUSIC_TRACKS.room).toBe('/music/room.mp3')
    expect(MUSIC_TRACKS.win_village).toBe('/music/win_villager.mp3')
    expect(MUSIC_TRACKS.win_werewolves).toBe('/music/win_werewolves.m4a')
    expect(MUSIC_TRACKS.win_lovers).toBe('/music/win_cupid.mp3')
    expect(MUSIC_TRACKS.win_fool).toBe('/music/win_fool.mp3')
  })
})

describe('screenTrack', () => {
  it('ngoài phòng, lúc đang chuyển vào phòng và lúc màn tải còn hiện thì phát nhạc loading', () => {
    expect(screenTrack(false, false, 'room')).toBe('loading')
    expect(screenTrack(false, true, 'night')).toBe('loading')
    expect(screenTrack(true, false, 'room')).toBe('loading')
    expect(screenTrack(true, false, 'night')).toBe('loading')
  })

  it('phòng đã vào xong thì theo pha của phòng', () => {
    expect(screenTrack(true, true, 'room')).toBe('room')
    expect(screenTrack(true, true, 'night')).toBe('night')
  })
})

describe('musicLevel', () => {
  it('tắt tiếng thì im', () => {
    expect(musicLevel('day', false, false)).toBe(0)
  })

  it('nhạc thường nhỏ lại khi chiếu cutscene', () => {
    expect(musicLevel('night', true, false)).toBe(MUSIC_VOLUME)
    expect(musicLevel('day', true, true)).toBe(MUSIC_VOLUME * MUSIC_DUCK)
  })

  it('nhạc thắng chờ video thắng chiếu xong mới vang', () => {
    expect(musicLevel('win_werewolves', true, true)).toBe(0)
    expect(musicLevel('win_werewolves', true, false)).toBe(MUSIC_VOLUME)
  })
})

describe('startsFromBeginning', () => {
  it('nhạc chờ và nhạc thắng phát lại từ đầu, ngày đêm phát tiếp', () => {
    expect(startsFromBeginning('loading')).toBe(true)
    expect(startsFromBeginning('room')).toBe(true)
    expect(startsFromBeginning('win_lovers')).toBe(true)
    expect(startsFromBeginning('day')).toBe(false)
    expect(startsFromBeginning('night')).toBe(false)
  })
})
