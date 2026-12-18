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

const ELDER_CAST: readonly (readonly [string, RoleView])[] = [
  ['An', 'werewolf'],
  ['Bình', 'bear_tamer'],
  ['Chi', 'elder'],
  ['Dũng', 'traitor'],
  ['Em', 'hunter'],
]

const HEADHUNTER_CAST: readonly (readonly [string, RoleView])[] = [
  ['An', 'werewolf'],
  ['Bình', 'headhunter'],
  ['Chi', 'seer'],
  ['Dũng', 'villager'],
  ['Em', 'villager'],
]

const PACK_CAST: readonly (readonly [string, RoleView])[] = [
  ['An', 'alpha_wolf'],
  ['Bình', 'wolf_shaman'],
  ['Chi', 'seer'],
  ['Dũng', 'villager'],
  ['Em', 'villager'],
]

const PRIEST_CAST: readonly (readonly [string, RoleView])[] = [
  ['An', 'werewolf'],
  ['Bình', 'priest'],
  ['Chi', 'hunter'],
  ['Dũng', 'headhunter'],
  ['Em', 'villager'],
]

const CONTRACT: FilmEntry = { kind: 'headhunter_target', target: 'Chi' }

function film(entries: FilmEntry[], cast = CAST): FilmView {
  return {
    players: cast.map(([nickname, role], seat) => ({ id: nickname, nickname, seat, role })),
    entries,
    secret_mode: null,
  }
}

function night(
  overrides: Partial<Extract<FilmEntry, { kind: 'night' }>> = {},
): Extract<FilmEntry, { kind: 'night' }> {
  return {
    kind: 'night',
    night: 1,
    guard_target: null,
    trap_target: null,
    hunter_target: null,
    wolf_choices: {},
    bitten: null,
    second_bitten: null,
    witch_saved: false,
    witch_poison: null,
    hexed: null,
    seer_check: null,
    detective_check: null,
    turned: null,
    elder_survived: null,
    bear_growl: false,
    charmed: [],
    trapped_wolf: null,
    trap_saved: null,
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

  it('chỉ mới có mục tiêu của Thợ săn người thì cũng chưa có phim', () => {
    expect(hasFilm(film([CONTRACT], HEADHUNTER_CAST))).toBe(false)
    expect(hasFilm(film([CONTRACT, night()], HEADHUNTER_CAST))).toBe(true)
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
    expect(captions([night()])).toContain('Bầy Sói không chọn ai để cắn.')
  })

  it('bầy chọn lệch thì chỉ nêu Sói chọn đúng người bị cắn', () => {
    const beats = buildFilm(
      film([night({ wolf_choices: { An: 'Lan', Bình: 'Chi' }, bitten: 'Lan' })]),
      null,
    )
    const bite = beats.find((beat) => beat.links.some((link) => link.kind === 'bite'))
    expect(bite?.caption).toBe('Bầy Sói chọn lệch nhau. Sói An cắn Lan (Dân).')
    expect(bite?.links).toHaveLength(2)
    expect(bite?.focus).toEqual(['An', 'Lan'])
  })

  it('kể vai trong bầy, chuyện yểm và vì sao Tiên tri soi ra Xấu', () => {
    const beats = buildFilm(
      film(
        [
          night({
            night: 2,
            hexed: 'Dũng',
            wolf_choices: { An: 'Em', Bình: 'Em' },
            bitten: 'Em',
            seer_check: { target: 'Dũng', alignment: 'evil' },
          }),
        ],
        PACK_CAST,
      ),
      null,
    )
    const told = beats.map((beat) => beat.caption)
    expect(told.slice(0, 4)).toEqual([
      'Sói của ván này: An (Sói Đầu Đàn), Bình (Sói Pháp Sư).',
      'Sói Pháp Sư Bình đã yểm Dũng (Dân) lúc ban ngày.',
      'Sói An, Bình cắn Em (Dân).',
      'Tiên tri Chi soi Dũng: Xấu vì người này đang bị yểm.',
    ])
    expect(beats[1]?.links).toEqual([{ from: 'Bình', to: 'Dũng', kind: 'hex' }])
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
          powers_lost: false,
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
        { kind: 'vote', day: 1, votes: {}, lynched: null, powers_lost: false, deaths: [] },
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

  it('kể Thợ săn nhắm ai và kéo người đó chết theo, cả ban đêm lẫn lúc bị treo cổ', () => {
    const beats = buildFilm(
      film([
        night({ hunter_target: 'An' }),
        {
          kind: 'vote',
          day: 1,
          votes: { Lan: 'Giang' },
          lynched: 'Giang',
          powers_lost: false,
          deaths: [
            { player: 'Giang', cause: 'lynched' },
            { player: 'An', cause: 'shot' },
          ],
        },
      ]),
      null,
    )
    const aim = beats.find((beat) => beat.caption === 'Thợ săn Giang nhắm An (Sói).')
    expect(aim?.night).toBe(true)
    expect(aim?.links).toEqual([{ from: 'Giang', to: 'An', kind: 'shot' }])
    const lynch = beats.find((beat) => beat.caption.includes('bị treo cổ'))
    expect(lynch?.caption).toBe('Giang (Thợ săn) bị treo cổ, An (Sói) bị Thợ săn kéo chết theo.')
    expect(lynch?.links).toEqual([{ from: 'Giang', to: 'An', kind: 'shot' }])

    const dawn = buildFilm(
      film([
        night({
          hunter_target: 'An',
          deaths: [
            { player: 'An', cause: 'shot' },
            { player: 'Giang', cause: 'bitten' },
          ],
        }),
      ]),
      null,
    ).find((beat) => beat.caption.startsWith('Trời sáng'))
    expect(dawn?.links).toEqual([{ from: 'Giang', to: 'An', kind: 'shot' }])
  })

  it('kể đặt bẫy, bẫy giết Sói và bẫy chặn đòn khác', () => {
    const cast = [
      ['An', 'werewolf'],
      ['Bình', 'beast_hunter'],
      ['Chi', 'witch'],
      ['Dũng', 'hunter'],
      ['Em', 'villager'],
    ] as const
    const beatsOf = (entry: FilmEntry) => buildFilm(film([entry], cast), null)
    const captionsOf = (entry: FilmEntry) => beatsOf(entry).map((beat) => beat.caption)

    const set = beatsOf(night({ trap_target: 'Em' })).find((beat) => beat.links.length > 0)
    expect(set?.caption).toBe('Thợ săn quái thú Bình đặt bẫy lên Em.')
    expect(set?.links).toEqual([{ from: 'Bình', to: 'Em', kind: 'trap' }])
    expect(captionsOf(night({ trap_target: 'Bình' }))).toContain(
      'Thợ săn quái thú Bình đặt bẫy lên chính mình.',
    )

    const sprung = beatsOf(
      night({
        wolf_choices: { An: 'Em' },
        bitten: 'Em',
        guard_target: 'Em',
        trapped_wolf: 'An',
        deaths: [{ player: 'An', cause: 'trapped' }],
      }),
    ).find((beat) => beat.caption.startsWith('Bẫy'))
    expect(sprung?.caption).toBe(
      'Bẫy cứu Em khỏi Sói và giết An. Trời sáng: An (Sói) dính bẫy chết.',
    )
    expect(sprung?.focus).toEqual(['An', 'Em'])

    expect(captionsOf(night({ witch_poison: 'Em', trap_saved: 'Em' }))).toContain(
      'Bẫy cứu Em khỏi bình độc. Trời sáng, không ai chết.',
    )
    expect(
      captionsOf(
        night({
          hunter_target: 'Em',
          trap_saved: 'Em',
          deaths: [{ player: 'Dũng', cause: 'bitten' }],
        }),
      ),
    ).toContain('Bẫy cứu Em khỏi phát súng của Thợ săn. Trời sáng: Dũng (Thợ săn) bị Sói cắn chết.')
  })

  it('kể Mục Sư vẩy ai rồi ai chết, giữa trời sáng và lúc bỏ phiếu', () => {
    const vote: FilmEntry = {
      kind: 'vote',
      day: 1,
      votes: {},
      lynched: null,
      powers_lost: false,
      deaths: [],
    }
    const hit = buildFilm(
      film(
        [
          night(),
          {
            kind: 'holy_water',
            day: 1,
            priest: 'Bình',
            target: 'An',
            deaths: [{ player: 'An', cause: 'holy_water' }],
          },
          vote,
        ],
        PRIEST_CAST,
      ),
      null,
    )
    const splash = hit.findIndex((beat) => beat.caption.startsWith('Mục Sư'))
    expect(hit[splash]).toMatchObject({
      chapter: 'Ngày 1',
      night: false,
      caption: 'Mục Sư Bình vẩy nước thánh lên An (Sói).',
      links: [{ from: 'Bình', to: 'An', kind: 'holy_water' }],
    })
    expect(hit[splash]?.dead.has('An')).toBe(false)
    expect(hit[splash + 1]?.caption).toBe('An (Sói) chết vì nước thánh.')
    expect(hit[splash + 2]?.caption).toBe('Không ai bỏ phiếu treo ai.')
    expect(hit[splash + 2]?.dead.has('An')).toBe(true)

    const missed = buildFilm(
      film(
        [
          { kind: 'headhunter_target', target: 'Bình' },
          night(),
          {
            kind: 'holy_water',
            day: 1,
            priest: 'Bình',
            target: 'Em',
            deaths: [
              { player: 'Bình', cause: 'holy_water' },
              { player: 'Chi', cause: 'heartbreak' },
              { player: 'An', cause: 'shot' },
            ],
          },
        ],
        PRIEST_CAST,
      ),
      null,
    )
    const outcome = missed.find((beat) => beat.caption.includes('chết vì nước thánh'))
    expect(outcome?.caption).toBe(
      'Bình (Mục Sư) chết vì nước thánh, Chi (Thợ săn) chết theo người yêu, An (Sói) bị Thợ săn kéo chết theo. Mục tiêu không bị treo cổ nên Thợ săn người Dũng về phe Dân.',
    )
    expect(outcome?.links).toEqual([{ from: 'Chi', to: 'An', kind: 'shot' }])
  })

  it('kể Kẻ thổi sáo mê hoặc ai, sau Tiên tri và trước khi trời sáng', () => {
    const cast = [
      ['An', 'werewolf'],
      ['Bình', 'piper'],
      ['Chi', 'seer'],
      ['Dũng', 'villager'],
      ['Em', 'villager'],
    ] as const
    const beats = buildFilm(
      film(
        [
          night({ seer_check: { target: 'Bình', alignment: 'unknown' }, charmed: ['An', 'Chi'] }),
          night({ night: 2, charmed: [] }),
        ],
        cast,
      ),
      { winner: 'piper', winners: ['Bình'] },
    )
    expect(beats.map((beat) => beat.caption)).toEqual([
      'Sói của ván này: An.',
      'Bầy Sói không chọn ai để cắn.',
      'Tiên tri Chi soi Bình: Không rõ.',
      'Kẻ thổi sáo Bình mê hoặc An, Chi.',
      'Trời sáng, không ai chết.',
      'Bầy Sói không chọn ai để cắn.',
      'Trời sáng, không ai chết.',
      'Kẻ thổi sáo thắng.',
    ])
    expect(beats[3]?.links).toEqual([
      { from: 'Bình', to: 'An', kind: 'charm' },
      { from: 'Bình', to: 'Chi', kind: 'charm' },
    ])
    expect(beats[3]?.focus).toEqual(['Bình', 'An', 'Chi'])
    expect(beats[3]?.night).toBe(true)
  })

  it('kể Thám tử điều tra hai người, sau Tiên tri và trước Kẻ thổi sáo', () => {
    const cast = [
      ['An', 'werewolf'],
      ['Bình', 'piper'],
      ['Chi', 'seer'],
      ['Dũng', 'detective'],
      ['Em', 'villager'],
    ] as const
    const beats = buildFilm(
      film(
        [
          night({
            seer_check: { target: 'An', alignment: 'evil' },
            detective_check: { targets: ['An', 'Em'], same_side: false },
            charmed: ['Chi', 'Em'],
          }),
          night({ night: 2, detective_check: { targets: ['Chi', 'Em'], same_side: true } }),
        ],
        cast,
      ),
      null,
    )
    expect(beats.map((beat) => beat.caption)).toEqual([
      'Sói của ván này: An.',
      'Bầy Sói không chọn ai để cắn.',
      'Tiên tri Chi soi An: Xấu.',
      'Thám tử Dũng điều tra An và Em: Khác phe.',
      'Kẻ thổi sáo Bình mê hoặc Chi, Em.',
      'Trời sáng, không ai chết.',
      'Bầy Sói không chọn ai để cắn.',
      'Thám tử Dũng điều tra Chi và Em: Cùng phe.',
      'Trời sáng, không ai chết.',
      'Không ai thắng.',
    ])
    expect(beats[3]?.links).toEqual([
      { from: 'Dũng', to: 'An', kind: 'detective' },
      { from: 'Dũng', to: 'Em', kind: 'detective' },
    ])
    expect(beats[3]?.focus).toEqual(['Dũng', 'An', 'Em'])
  })

  describe('Thợ săn người', () => {
    const tell = (...entries: FilmEntry[]) =>
      buildFilm(film([CONTRACT, ...entries], HEADHUNTER_CAST), null)
    const lynch = (
      lynched: string,
      deaths: Extract<FilmEntry, { kind: 'vote' }>['deaths'],
    ): FilmEntry => ({
      kind: 'vote',
      day: 1,
      votes: { An: lynched },
      lynched,
      powers_lost: false,
      deaths,
    })

    it('mở đầu bằng mục tiêu, trước khi trời tối', () => {
      const beat = tell(night())[1]
      expect(beat?.caption).toBe('Thợ săn người Bình nhận mục tiêu Chi (Tiên tri).')
      expect(beat?.chapter).toBe('Trước khi trời tối')
      expect(beat?.night).toBe(false)
      expect(beat?.links).toEqual([{ from: 'Bình', to: 'Chi', kind: 'contract' }])
    })

    it('mục tiêu bị treo thì kể đã treo đúng, kể cả khi kéo Thợ săn người chết theo', () => {
      const beats = tell(
        night(),
        lynch('Chi', [
          { player: 'Chi', cause: 'lynched' },
          { player: 'Bình', cause: 'heartbreak' },
        ]),
      )
      expect(beats.map((beat) => beat.caption)).toContain(
        'Chi (Tiên tri) bị treo cổ, Bình (Thợ săn người) chết theo người yêu. Làng đã treo đúng mục tiêu của Thợ săn người Bình.',
      )
    })

    it('mục tiêu chết trong đêm hay bị kéo theo ban ngày thì về phe Dân', () => {
      const joined = 'Mục tiêu không bị treo cổ nên Thợ săn người Bình về phe Dân.'
      const bitten = tell(night({ deaths: [{ player: 'Chi', cause: 'bitten' }] }))
      expect(bitten.map((beat) => beat.caption)).toContain(
        `Trời sáng: Chi (Tiên tri) bị Sói cắn chết. ${joined}`,
      )
      const dragged = tell(
        night(),
        lynch('Dũng', [
          { player: 'Dũng', cause: 'lynched' },
          { player: 'Chi', cause: 'heartbreak' },
        ]),
      )
      expect(dragged.map((beat) => beat.caption)).toContain(
        `Dũng (Dân) bị treo cổ, Chi (Tiên tri) chết theo người yêu. ${joined}`,
      )
    })

    it('Thợ săn người chết trước thì treo đúng mục tiêu cũng không còn tác dụng', () => {
      const beats = tell(
        night({ deaths: [{ player: 'Bình', cause: 'bitten' }] }),
        lynch('Chi', [{ player: 'Chi', cause: 'lynched' }]),
      )
      expect(beats.map((beat) => beat.caption)).toContain(
        'Chi (Tiên tri) bị treo cổ. Đúng mục tiêu, nhưng Thợ săn người Bình đã chết từ trước.',
      )
    })

    it('người khác chết thì không nhắc tới mục tiêu', () => {
      const beats = tell(night({ deaths: [{ player: 'Em', cause: 'bitten' }] }))
      expect(beats.map((beat) => beat.caption)).toContain('Trời sáng: Em (Dân) bị Sói cắn chết.')
    })
  })

  it('kể Kẻ phản bội, Già làng sống sót, gấu gầm và làng treo nhầm Già làng', () => {
    const beats = buildFilm(
      film(
        [
          night({
            wolf_choices: { An: 'Chi' },
            bitten: 'Chi',
            elder_survived: 'Chi',
            bear_growl: true,
          }),
          {
            kind: 'vote',
            day: 1,
            votes: { An: 'Chi', Dũng: 'Chi' },
            lynched: 'Chi',
            powers_lost: true,
            deaths: [{ player: 'Chi', cause: 'lynched' }],
          },
        ],
        ELDER_CAST,
      ),
      null,
    )
    const captionsOf = beats.map((beat) => beat.caption)
    expect(captionsOf[0]).toBe('Sói của ván này: An. Kẻ phản bội: Dũng.')
    expect(beats[0]?.focus).toEqual(['An', 'Dũng'])
    expect(captionsOf).toContain(
      'Già làng Chi bị cắn nhưng sống sót. Trời sáng, không ai chết. Gấu của Bình gầm: có Sói ngồi sát bên.',
    )
    expect(captionsOf).toContain(
      'Chi (Già làng) bị treo cổ. Làng treo nhầm Già làng, phe Dân mất năng lực tới hết ván.',
    )
    const dawn = beats.find((beat) => beat.caption.startsWith('Già làng'))
    expect(dawn?.focus).toEqual(['Chi', 'Bình'])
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

describe('chế độ túi mù trong phim', () => {
  const LONE_CAST: readonly (readonly [string, RoleView])[] = [
    ['An', 'alpha_wolf'],
    ['Bình', 'priest'],
    ['Chi', 'villager'],
    ['Dũng', 'villager'],
    ['Em', 'villager'],
  ]

  it('mở đầu bằng mode túi mù đã bốc', () => {
    const view = { ...film([night()]), secret_mode: 'spin' as const }
    expect(buildFilm(view, null)[0]?.caption).toBe('Túi mù ván này: Vòng quay.')
    expect(buildFilm(film([night()]), null)[0]?.caption).toBe('Sói của ván này: An, Bình.')
  })

  it('Sói Đầu Đàn đơn độc cắn 2 người trong cùng một cảnh', () => {
    const view = {
      ...film(
        [
          night({
            wolf_choices: { An: 'Chi' },
            bitten: 'Chi',
            second_bitten: 'Dũng',
            deaths: [
              { player: 'Chi', cause: 'bitten' },
              { player: 'Dũng', cause: 'bitten' },
            ],
          }),
        ],
        LONE_CAST,
      ),
      secret_mode: 'lone_alpha' as const,
    }
    const beats = buildFilm(view, null)
    expect(beats[0]?.caption).toBe('Túi mù ván này: Sói Đầu Đàn đơn độc.')
    const bite = beats.find((beat) => beat.links.some((link) => link.kind === 'bite'))
    expect(bite?.caption).toBe('Sói An cắn Chi (Dân) và Dũng (Dân).')
    expect(bite?.links).toEqual([
      { from: 'An', to: 'Chi', kind: 'bite' },
      { from: 'An', to: 'Dũng', kind: 'bite' },
    ])
  })

  it('Sói không chọn kịp thì nói máy cắn thay', () => {
    const beats = buildFilm(
      film([night({ bitten: 'Chi', second_bitten: 'Dũng' })], LONE_CAST),
      null,
    )
    expect(beats.map((beat) => beat.caption)).toContain(
      'Sói không chọn kịp, máy cắn thay Chi (Dân) và Dũng (Dân).',
    )
  })
})
