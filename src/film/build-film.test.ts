import { describe, expect, it } from 'vitest'
import type { FilmEntry } from '../protocol/generated/FilmEntry'
import type { FilmView } from '../protocol/generated/FilmView'
import type { RoleView } from '../protocol/generated/RoleView'
import { MAX_CHATS_IN_A_ROW, buildFilm, hasFilm, mostSuspected, trimChats } from './build-film'

const CAST: readonly (readonly [string, RoleView])[] = [
  ['An', 'werewolf'],
  ['Bình', 'werewolf'],
  ['Chi', 'seer'],
  ['Dũng', 'guard'],
  ['Em', 'witch'],
  ['Giang', 'hunter'],
  ['Hà', 'cupid'],
  ['Khoa', 'half_wolf'],
  ['Lan', 'villager'],
]

function film(entries: FilmEntry[]): FilmView {
  return {
    players: CAST.map(([nickname, role], seat) => ({ id: nickname, nickname, seat, role })),
    entries,
  }
}

function night(
  overrides: Partial<Extract<FilmEntry, { kind: 'night' }>> = {},
): Extract<FilmEntry, { kind: 'night' }> {
  return {
    kind: 'night',
    night: 1,
    guard_target: null,
    wolf_choices: {},
    bitten: null,
    witch_saved: false,
    witch_poison: null,
    seer_check: null,
    turned: null,
    suspicions: {},
    deaths: [],
    ...overrides,
  }
}

function chat(player: string, atNight: boolean): FilmEntry {
  return { kind: 'chat', player, phrase: 'liar', at_night: atNight }
}

function captions(entries: FilmEntry[]): string[] {
  return buildFilm(film(entries), { winner: 'village', winners: ['Chi'] }).map(
    (beat) => beat.caption,
  )
}

describe('hasFilm', () => {
  it('ván chưa qua đêm nào thì không có phim, dù có chat', () => {
    expect(hasFilm(film([chat('An', false)]))).toBe(false)
    expect(buildFilm(film([chat('An', false)]), null)).toEqual([])
    expect(hasFilm(film([night()]))).toBe(true)
  })
})

describe('buildFilm', () => {
  it('kể đủ hành động trong đêm theo thứ tự gọi vai rồi mới tới kết quả', () => {
    expect(
      captions([
        { kind: 'lovers_paired', lovers: ['Hà', 'Lan'], random: false },
        night({
          guard_target: 'Dũng',
          wolf_choices: { An: 'Lan', Bình: 'Lan' },
          bitten: 'Lan',
          witch_poison: 'An',
          seer_check: { target: 'Bình', alignment: 'evil' },
          suspicions: { Chi: 'An', Lan: 'An', Hà: 'Chi' },
          deaths: [
            { player: 'An', cause: 'poisoned' },
            { player: 'Hà', cause: 'heartbreak' },
            { player: 'Lan', cause: 'bitten' },
          ],
        }),
      ]),
    ).toEqual([
      'Sói của ván này: An, Bình.',
      'Cupid Hà ghép đôi Hà với Lan.',
      'Bảo vệ Dũng tự bảo vệ mình.',
      'Sói An, Bình cắn Lan (Dân).',
      'Phù thủy Em đầu độc An (Sói).',
      'Tiên tri Chi soi Bình: Xấu.',
      'Ai nghi ai: làng nghi An nhất.',
      'Trời sáng: An (Sói) trúng độc chết, Hà (Cupid) chết theo người yêu, Lan (Dân) bị Sói cắn chết.',
      'Dân làng thắng.',
    ])
  })

  it('nói rõ vì sao không ai chết', () => {
    const bite = { wolf_choices: { An: 'Lan' }, bitten: 'Lan' }
    expect(captions([night({ ...bite, guard_target: 'Lan' })])).toContain(
      'Bảo vệ đã đỡ cho Lan. Trời sáng, không ai chết.',
    )
    expect(captions([night({ ...bite, witch_saved: true })])).toContain('Phù thủy Em cứu Lan.')
    expect(captions([night({ wolf_choices: { An: 'Lan', Bình: 'Chi' } })])).toContain(
      'Bầy Sói không chọn trùng một người nên không cắn được ai.',
    )
    expect(captions([night()])).toContain('Bầy Sói không chọn ai để cắn.')
  })

  it('Bán sói chỉ mang tên đã hóa Sói từ lúc trời sáng', () => {
    const beats = buildFilm(
      film([
        night({ wolf_choices: { An: 'Khoa' }, bitten: 'Khoa', turned: 'Khoa' }),
        {
          kind: 'vote',
          day: 1,
          votes: { Lan: 'Khoa', Chi: null },
          lynched: 'Khoa',
          deaths: [{ player: 'Khoa', cause: 'lynched' }],
        },
      ]),
      null,
    )
    const bite = beats.find((beat) => beat.links.some((link) => link.kind === 'bite'))
    expect(bite?.caption).toBe('Sói An cắn Khoa (Bán sói).')
    expect(bite?.turned.has('Khoa')).toBe(false)
    expect(beats.map((beat) => beat.caption)).toContain('Khoa (Bán sói (đã hóa Sói)) bị treo cổ.')
  })

  it('người chết chỉ ngã xuống từ cảnh báo tử trở đi', () => {
    const beats = buildFilm(
      film([
        night({
          wolf_choices: { An: 'Lan' },
          bitten: 'Lan',
          deaths: [{ player: 'Lan', cause: 'bitten' }],
        }),
      ]),
      null,
    )
    const dawn = beats.findIndex((beat) => beat.caption.startsWith('Trời sáng'))
    expect(beats.slice(0, dawn).every((beat) => !beat.dead.has('Lan'))).toBe(true)
    expect(beats.slice(dawn).every((beat) => beat.dead.has('Lan'))).toBe(true)
  })

  it('đặt chat đúng chương và đúng ngày hay đêm', () => {
    const beats = buildFilm(
      film([
        chat('An', false),
        chat('Bình', true),
        night(),
        chat('Chi', false),
        { kind: 'vote', day: 1, votes: {}, lynched: null, deaths: [] },
        chat('Dũng', true),
        night({ night: 2 }),
      ]),
      null,
    )
    const scenes = beats.flatMap((beat) =>
      beat.chat ? [[beat.chat.playerId, beat.chapter, beat.night]] : [],
    )
    expect(scenes).toEqual([
      ['An', 'Trước khi trời tối', false],
      ['Bình', 'Đêm 1', true],
      ['Chi', 'Ngày 1', false],
      ['Dũng', 'Đêm 2', true],
    ])
  })

  it('phân biệt Thợ săn tự bắn với máy bắn thay', () => {
    const shot = (random: boolean): FilmEntry => ({
      kind: 'hunter_shot',
      hunter: 'Giang',
      target: 'An',
      random,
      deaths: [{ player: 'An', cause: 'shot' }],
    })
    expect(captions([night(), shot(false)])).toContain('Thợ săn Giang bắn An (Sói).')
    expect(captions([night(), shot(true)])).toContain('Thợ săn Giang hết giờ, máy bắn An (Sói).')
  })
})

describe('trimChats', () => {
  it('chỉ giữ vài câu cuối của mỗi đoạn chat liền nhau', () => {
    const many = Array.from({ length: 9 }, (_, index) => chat(`p${index}`, true))
    const kept = trimChats([...many, night(), chat('An', false)], MAX_CHATS_IN_A_ROW)
    expect(kept.map((entry) => (entry.kind === 'chat' ? entry.player : entry.kind))).toEqual([
      'p5',
      'p6',
      'p7',
      'p8',
      'night',
      'An',
    ])
  })
})

describe('mostSuspected', () => {
  it('trả mọi người hòa nhau, không ai bị nghi thì rỗng', () => {
    expect(mostSuspected({ a: 'x', b: 'y', c: 'x', d: 'y', e: 'z' })).toEqual(['x', 'y'])
    expect(mostSuspected({})).toEqual([])
  })
})
