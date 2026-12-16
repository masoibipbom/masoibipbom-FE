import { CHAT_TEXT } from '../chat/phrases'
import { ALIGNMENT_TEXT, NO_WINNER_TEXT, WINNER_TEXT, roleName } from '../game/labels'
import { UNKNOWN_PLAYER } from '../game/players'
import type { ChatPhrase } from '../protocol/generated/ChatPhrase'
import type { DeathCauseView } from '../protocol/generated/DeathCauseView'
import type { FilmDeath } from '../protocol/generated/FilmDeath'
import type { FilmEntry } from '../protocol/generated/FilmEntry'
import type { FilmView } from '../protocol/generated/FilmView'
import type { ResultView } from '../protocol/generated/ResultView'
import type { RoleView } from '../protocol/generated/RoleView'

export type FilmLinkKind =
  'lovers' | 'guard' | 'bite' | 'save' | 'poison' | 'seer' | 'charm' | 'suspect' | 'vote' | 'shot'

export type FilmLink = {
  readonly from: string
  readonly to: string
  readonly kind: FilmLinkKind
}

export type FilmBeat = {
  readonly chapter: string
  readonly night: boolean
  readonly caption: string
  readonly ms: number
  readonly links: readonly FilmLink[]
  readonly focus: readonly string[]
  readonly chat: { readonly playerId: string; readonly phrase: ChatPhrase } | null
  readonly dead: ReadonlySet<string>
  readonly turned: ReadonlySet<string>
}

export const ACTION_MS = 3200
export const RESULT_MS = 3600
export const CHAT_MS = 1600
export const MAX_CHATS_IN_A_ROW = 4
const MAX_NAMED_TOGETHER = 3

const DEATH_TEXT: Readonly<Record<DeathCauseView, string>> = {
  bitten: 'bị Sói cắn chết',
  poisoned: 'trúng độc chết',
  heartbreak: 'chết theo người yêu',
  shot: 'bị bắn chết',
  lynched: 'bị treo cổ',
}

type Entry<K extends FilmEntry['kind']> = Extract<FilmEntry, { kind: K }>

type Shot = Partial<Pick<FilmBeat, 'links' | 'focus' | 'chat' | 'ms'>> & {
  readonly caption: string
}

export function hasFilm(film: FilmView): boolean {
  return film.entries.some((entry) => entry.kind !== 'chat')
}

export function trimChats(entries: readonly FilmEntry[], limit: number): FilmEntry[] {
  const kept: FilmEntry[] = []
  let previous: FilmEntry | null = null
  let inARow = 0
  for (const entry of [...entries].reverse()) {
    const sameRun =
      entry.kind === 'chat' && previous?.kind === 'chat' && previous.at_night === entry.at_night
    inARow = sameRun ? inARow + 1 : 1
    previous = entry
    if (entry.kind !== 'chat' || inARow <= limit) {
      kept.push(entry)
    }
  }
  return kept.reverse()
}

export function mostSuspected(suspicions: Readonly<Record<string, string>>): string[] {
  const counts = new Map<string, number>()
  for (const target of Object.values(suspicions)) {
    counts.set(target, (counts.get(target) ?? 0) + 1)
  }
  const most = Math.max(0, ...counts.values())
  return [...counts].filter(([, count]) => count === most).map(([id]) => id)
}

function linksTo(
  pairs: Readonly<Record<string, string | null>>,
  kind: FilmLinkKind,
): readonly FilmLink[] {
  return Object.entries(pairs).flatMap(([from, to]) =>
    to === null || to === from ? [] : [{ from, to, kind }],
  )
}

export function buildFilm(film: FilmView, result: ResultView | null): readonly FilmBeat[] {
  if (!hasFilm(film)) {
    return []
  }

  const cast = new Map(film.players.map((player) => [player.id, player]))
  const beats: FilmBeat[] = []
  let dead: ReadonlySet<string> = new Set()
  let turned: ReadonlySet<string> = new Set()
  let chapter = 'Trước khi trời tối'
  let night = false
  let nights = 0

  const name = (id: string) => cast.get(id)?.nickname ?? UNKNOWN_PLAYER
  const names = (ids: readonly string[]) =>
    ids
      .flatMap((id) => cast.get(id) ?? [])
      .sort((a, b) => a.seat - b.seat)
      .map((player) => player.nickname)
      .join(', ')
  const withRole = (id: string) => {
    const player = cast.get(id)
    return player ? `${player.nickname} (${roleName(player.role, turned.has(id))})` : name(id)
  }
  const holder = (role: RoleView) => film.players.find((player) => player.role === role)?.id ?? null
  const deathText = (deaths: readonly FilmDeath[]) =>
    deaths.map((death) => `${withRole(death.player)} ${DEATH_TEXT[death.cause]}`).join(', ')
  const bury = (deaths: readonly FilmDeath[]) => {
    dead = new Set([...dead, ...deaths.map((death) => death.player)])
  }
  const fallNight = () => {
    night = true
    chapter = `Đêm ${nights + 1}`
  }
  const shoot = ({ caption, links = [], focus = [], chat = null, ms = ACTION_MS }: Shot) => {
    beats.push({ chapter, night, caption, ms, links, focus, chat, dead, turned })
  }
  const act = (role: RoleView, target: string, kind: FilmLinkKind, deed: string) => {
    const actor = holder(role)
    if (actor === null) {
      return
    }
    shoot({
      caption: `${roleName(role, false)} ${name(actor)} ${deed}.`,
      links: linksTo({ [actor]: target }, kind),
      focus: [actor, target],
    })
  }

  const showChat = (entry: Entry<'chat'>) => {
    if (entry.at_night) {
      fallNight()
    }
    shoot({
      caption: `${name(entry.player)}: “${CHAT_TEXT[entry.phrase]}”`,
      focus: [entry.player],
      chat: { playerId: entry.player, phrase: entry.phrase },
      ms: CHAT_MS,
    })
  }

  const showLovers = ({ lovers: [a, b], random }: Entry<'lovers_paired'>) => {
    fallNight()
    const cupid = holder('cupid')
    const pair = `${name(a)} với ${name(b)}`
    shoot({
      caption:
        random || cupid === null
          ? `Hết giờ, máy ghép đôi ${pair}.`
          : `Cupid ${name(cupid)} ghép đôi ${pair}.`,
      links: linksTo({ [a]: b }, 'lovers'),
      focus: [a, b],
    })
  }

  const showWolves = ({ bitten, wolf_choices: choices }: Entry<'night'>) => {
    const wolves = Object.keys(choices)
    if (wolves.length === 0) {
      shoot({ caption: 'Bầy Sói không chọn ai để cắn.' })
      return
    }
    shoot({
      caption:
        bitten === null
          ? 'Bầy Sói không chọn trùng một người nên không cắn được ai.'
          : `Sói ${names(wolves)} cắn ${withRole(bitten)}.`,
      links: linksTo(choices, 'bite'),
      focus: bitten === null ? wolves : [...wolves, bitten],
    })
  }

  const showCharm = (charmed: readonly string[]) => {
    const piper = holder('piper')
    if (piper === null || charmed.length === 0) {
      return
    }
    shoot({
      caption: `Kẻ thổi sáo ${name(piper)} mê hoặc ${names(charmed)}.`,
      links: charmed.map((to) => ({ from: piper, to, kind: 'charm' })),
      focus: [piper, ...charmed],
    })
  }

  const showSuspicions = (suspicions: Entry<'night'>['suspicions']) => {
    const top = mostSuspected(suspicions)
    if (top.length === 0) {
      return
    }
    const scattered = top.length > MAX_NAMED_TOGETHER
    shoot({
      caption: scattered
        ? 'Ai nghi ai: mỗi người nghi một kiểu.'
        : `Ai nghi ai: làng nghi ${names(top)} nhất.`,
      links: linksTo(suspicions, 'suspect'),
      focus: scattered ? [] : top,
      ms: RESULT_MS,
    })
  }

  const showDawn = (entry: Entry<'night'>) => {
    nights = entry.night
    night = false
    chapter = `Ngày ${entry.night}`
    const parts: string[] = []
    if (entry.bitten !== null && entry.bitten === entry.guard_target) {
      parts.push(`Bảo vệ đã đỡ cho ${name(entry.bitten)}.`)
    }
    if (entry.turned !== null) {
      parts.push(`${name(entry.turned)} bị cắn và hóa Sói.`)
      turned = new Set([...turned, entry.turned])
    }
    if (entry.elder_survived !== null) {
      parts.push(`Già làng ${name(entry.elder_survived)} bị cắn nhưng sống sót.`)
    }
    parts.push(
      entry.deaths.length === 0
        ? 'Trời sáng, không ai chết.'
        : `Trời sáng: ${deathText(entry.deaths)}.`,
    )
    const tamer = holder('bear_tamer')
    if (entry.bear_growl) {
      parts.push(
        tamer === null
          ? 'Gấu gầm: có Sói ngồi sát bên.'
          : `Gấu của ${name(tamer)} gầm: có Sói ngồi sát bên.`,
      )
    }
    bury(entry.deaths)
    shoot({
      caption: parts.join(' '),
      focus: [
        ...entry.deaths.map((death) => death.player),
        ...(entry.turned === null ? [] : [entry.turned]),
        ...(entry.elder_survived === null ? [] : [entry.elder_survived]),
        ...(entry.bear_growl && tamer !== null ? [tamer] : []),
      ],
      ms: RESULT_MS,
    })
  }

  const showNight = (entry: Entry<'night'>) => {
    fallNight()
    const { guard_target: guarded, bitten, witch_poison: poisoned, seer_check: check } = entry
    if (guarded !== null) {
      const own = guarded === holder('guard')
      act('guard', guarded, 'guard', own ? 'tự bảo vệ mình' : `bảo vệ ${name(guarded)}`)
    }
    showWolves(entry)
    if (entry.witch_saved && bitten !== null) {
      const own = bitten === holder('witch')
      act('witch', bitten, 'save', own ? 'tự cứu mình' : `cứu ${name(bitten)}`)
    }
    if (poisoned !== null) {
      act('witch', poisoned, 'poison', `đầu độc ${withRole(poisoned)}`)
    }
    if (check !== null) {
      const verdict = ALIGNMENT_TEXT[check.alignment]
      act('seer', check.target, 'seer', `soi ${name(check.target)}: ${verdict}`)
    }
    showCharm(entry.charmed)
    showSuspicions(entry.suspicions)
    showDawn(entry)
  }

  const showVote = (entry: Entry<'vote'>) => {
    const links = linksTo(entry.votes, 'vote')
    shoot({
      caption: links.length === 0 ? 'Không ai bỏ phiếu treo ai.' : 'Dân làng bỏ phiếu.',
      links,
    })
    const outcome =
      entry.deaths.length === 0 ? 'Không ai bị treo cổ.' : `${deathText(entry.deaths)}.`
    const caption = entry.powers_lost
      ? `${outcome} Làng treo nhầm Già làng, phe Dân mất năng lực tới hết ván.`
      : outcome
    bury(entry.deaths)
    shoot({ caption, focus: entry.deaths.map((death) => death.player), ms: RESULT_MS })
  }

  const showHunter = ({ hunter, target, random, deaths }: Entry<'hunter_shot'>) => {
    if (target === null) {
      return
    }
    const follows = deaths.filter((death) => death.player !== target)
    const shot = random
      ? `Thợ săn ${name(hunter)} hết giờ, máy bắn ${withRole(target)}.`
      : `Thợ săn ${name(hunter)} bắn ${withRole(target)}.`
    bury(deaths)
    shoot({
      caption: follows.length === 0 ? shot : `${shot} ${deathText(follows)}.`,
      links: linksTo({ [hunter]: target }, 'shot'),
      focus: [hunter, ...deaths.map((death) => death.player)],
      ms: RESULT_MS,
    })
  }

  const wolves = film.players.filter((player) => player.role === 'werewolf').map(({ id }) => id)
  const traitor = holder('traitor')
  shoot({
    caption:
      traitor === null
        ? `Sói của ván này: ${names(wolves)}.`
        : `Sói của ván này: ${names(wolves)}. Kẻ phản bội: ${name(traitor)}.`,
    focus: traitor === null ? wolves : [...wolves, traitor],
    ms: RESULT_MS,
  })

  for (const entry of trimChats(film.entries, MAX_CHATS_IN_A_ROW)) {
    switch (entry.kind) {
      case 'chat':
        showChat(entry)
        break
      case 'lovers_paired':
        showLovers(entry)
        break
      case 'night':
        showNight(entry)
        break
      case 'vote':
        showVote(entry)
        break
      case 'hunter_shot':
        showHunter(entry)
        break
    }
  }

  night = false
  chapter = 'Kết cục'
  shoot({
    caption: `${result?.winner ? WINNER_TEXT[result.winner] : NO_WINNER_TEXT}.`,
    focus: result?.winners ?? [],
    ms: RESULT_MS,
  })
  return beats
}
