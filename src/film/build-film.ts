import { CHAT_TEXT } from '../chat/phrases'
import {
  ALIGNMENT_TEXT,
  NO_WINNER_TEXT,
  SECRET_MODE_NAMES,
  WINNER_TEXT,
  roleName,
  sameSideText,
} from '../game/labels'
import { UNKNOWN_PLAYER } from '../game/players'
import { isWolfRole } from '../game/role-guide'
import type { ChatPhrase } from '../protocol/generated/ChatPhrase'
import type { DeathCauseView } from '../protocol/generated/DeathCauseView'
import type { FilmDeath } from '../protocol/generated/FilmDeath'
import type { FilmEntry } from '../protocol/generated/FilmEntry'
import type { FilmView } from '../protocol/generated/FilmView'
import type { ResultView } from '../protocol/generated/ResultView'
import type { RoleView } from '../protocol/generated/RoleView'

export type FilmLinkKind =
  | 'lovers'
  | 'guard'
  | 'trap'
  | 'bite'
  | 'save'
  | 'poison'
  | 'seer'
  | 'detective'
  | 'charm'
  | 'suspect'
  | 'vote'
  | 'shot'
  | 'contract'
  | 'hex'
  | 'holy_water'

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
  shot: 'bị Thợ săn kéo chết theo',
  lynched: 'bị treo cổ',
  trapped: 'dính bẫy chết',
  holy_water: 'chết vì nước thánh',
}

type Entry<K extends FilmEntry['kind']> = Extract<FilmEntry, { kind: K }>

type Shot = Partial<Pick<FilmBeat, 'links' | 'focus' | 'chat' | 'ms'>> & {
  readonly caption: string
}

export function hasFilm(film: FilmView): boolean {
  return film.entries.some(({ kind }) => kind !== 'chat' && kind !== 'headhunter_target')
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
  let target: string | null = null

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
  const dragLinks = (deaths: readonly FilmDeath[]): readonly FilmLink[] => {
    const hunter = holder('hunter')
    return hunter === null
      ? []
      : deaths
          .filter((death) => death.cause === 'shot')
          .map((death) => ({ from: hunter, to: death.player, kind: 'shot' }))
  }
  const bury = (deaths: readonly FilmDeath[]) => {
    dead = new Set([...dead, ...deaths.map((death) => death.player)])
  }
  const contractText = (deaths: readonly FilmDeath[]): string | null => {
    const headhunter = holder('headhunter')
    const death = deaths.find(({ player }) => player === target)
    if (headhunter === null || death === undefined) {
      return null
    }
    if (death.cause !== 'lynched') {
      return `Mục tiêu không bị treo cổ nên Thợ săn người ${name(headhunter)} về phe Dân.`
    }
    return dead.has(headhunter)
      ? `Đúng mục tiêu, nhưng Thợ săn người ${name(headhunter)} đã chết từ trước.`
      : `Làng đã treo đúng mục tiêu của Thợ săn người ${name(headhunter)}.`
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

  const showContract = (entry: Entry<'headhunter_target'>) => {
    target = entry.target
    act('headhunter', entry.target, 'contract', `nhận mục tiêu ${withRole(entry.target)}`)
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

  const showWolves = ({ bitten, second_bitten: second, wolf_choices: choices }: Entry<'night'>) => {
    if (bitten === null) {
      shoot({ caption: 'Bầy Sói không chọn ai để cắn.' })
      return
    }
    if (second !== null) {
      const biters = Object.keys(choices)
      const prey = `${withRole(bitten)} và ${withRole(second)}`
      shoot({
        caption:
          biters.length === 0
            ? `Sói không chọn kịp, máy cắn thay ${prey}.`
            : `Sói ${names(biters)} cắn ${prey}.`,
        links: biters.flatMap((from) => [
          { from, to: bitten, kind: 'bite' as const },
          { from, to: second, kind: 'bite' as const },
        ]),
        focus: [...biters, bitten, second],
      })
      return
    }
    const wolves = Object.keys(choices)
    const biters = wolves.filter((wolf) => choices[wolf] === bitten)
    const deed = `Sói ${names(biters)} cắn ${withRole(bitten)}.`
    shoot({
      caption: biters.length === wolves.length ? deed : `Bầy Sói chọn lệch nhau. ${deed}`,
      links: linksTo(choices, 'bite'),
      focus: [...biters, bitten],
    })
  }

  const showDetective = (check: Entry<'night'>['detective_check']) => {
    const detective = holder('detective')
    if (detective === null || check === null) {
      return
    }
    const [first, second] = check.targets
    shoot({
      caption: `Thám tử ${name(detective)} điều tra ${name(first)} và ${name(second)}: ${sameSideText(check.same_side)}.`,
      links: check.targets.map((to) => ({ from: detective, to, kind: 'detective' })),
      focus: [detective, first, second],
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
    if (entry.trapped_wolf !== null && entry.bitten !== null) {
      parts.push(`Bẫy cứu ${name(entry.bitten)} khỏi Sói và giết ${name(entry.trapped_wolf)}.`)
    } else if (entry.bitten !== null && entry.bitten === entry.guard_target) {
      parts.push(`Bảo vệ đã đỡ cho ${name(entry.bitten)}.`)
    }
    if (entry.trap_saved !== null) {
      const blow = entry.trap_saved === entry.witch_poison ? 'bình độc' : 'phát súng của Thợ săn'
      parts.push(`Bẫy cứu ${name(entry.trap_saved)} khỏi ${blow}.`)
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
    const contract = contractText(entry.deaths)
    if (contract !== null) {
      parts.push(contract)
    }
    bury(entry.deaths)
    shoot({
      caption: parts.join(' '),
      links: dragLinks(entry.deaths),
      focus: [
        ...entry.deaths.map((death) => death.player),
        ...(entry.trapped_wolf === null || entry.bitten === null ? [] : [entry.bitten]),
        ...(entry.trap_saved === null ? [] : [entry.trap_saved]),
        ...(entry.turned === null ? [] : [entry.turned]),
        ...(entry.elder_survived === null ? [] : [entry.elder_survived]),
        ...(entry.bear_growl && tamer !== null ? [tamer] : []),
      ],
      ms: RESULT_MS,
    })
  }

  const showNight = (entry: Entry<'night'>) => {
    fallNight()
    const {
      guard_target: guarded,
      trap_target: trap,
      hunter_target: aimed,
      bitten,
      witch_poison: poisoned,
      seer_check: check,
      hexed,
    } = entry
    if (hexed !== null) {
      act('wolf_shaman', hexed, 'hex', `đã yểm ${withRole(hexed)} lúc ban ngày`)
    }
    if (guarded !== null) {
      const own = guarded === holder('guard')
      act('guard', guarded, 'guard', own ? 'tự bảo vệ mình' : `bảo vệ ${name(guarded)}`)
    }
    if (trap !== null) {
      const own = trap === holder('beast_hunter')
      act(
        'beast_hunter',
        trap,
        'trap',
        own ? 'đặt bẫy lên chính mình' : `đặt bẫy lên ${name(trap)}`,
      )
    }
    if (aimed !== null) {
      act('hunter', aimed, 'shot', `nhắm ${withRole(aimed)}`)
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
      const fooled = check.target === hexed ? ' vì người này đang bị yểm' : ''
      act('seer', check.target, 'seer', `soi ${name(check.target)}: ${verdict}${fooled}`)
    }
    showDetective(entry.detective_check)
    showCharm(entry.charmed)
    showSuspicions(entry.suspicions)
    showDawn(entry)
  }

  const showHolyWater = (entry: Entry<'holy_water'>) => {
    act('priest', entry.target, 'holy_water', `vẩy nước thánh lên ${withRole(entry.target)}`)
    const contract = contractText(entry.deaths)
    const outcome = `${deathText(entry.deaths)}.`
    bury(entry.deaths)
    shoot({
      caption: contract === null ? outcome : `${outcome} ${contract}`,
      links: dragLinks(entry.deaths),
      focus: entry.deaths.map((death) => death.player),
      ms: RESULT_MS,
    })
  }

  const showVote = (entry: Entry<'vote'>) => {
    const links = linksTo(entry.votes, 'vote')
    shoot({
      caption: links.length === 0 ? 'Không ai bỏ phiếu treo ai.' : 'Dân làng bỏ phiếu.',
      links,
    })
    const outcome =
      entry.deaths.length === 0 ? 'Không ai bị treo cổ.' : `${deathText(entry.deaths)}.`
    const parts = [outcome]
    if (entry.powers_lost) {
      parts.push('Làng treo nhầm Già làng, phe Dân mất năng lực tới hết ván.')
    }
    const contract = contractText(entry.deaths)
    if (contract !== null) {
      parts.push(contract)
    }
    bury(entry.deaths)
    shoot({
      caption: parts.join(' '),
      links: dragLinks(entry.deaths),
      focus: entry.deaths.map((death) => death.player),
      ms: RESULT_MS,
    })
  }

  if (film.secret_mode !== null) {
    shoot({ caption: `Túi mù ván này: ${SECRET_MODE_NAMES[film.secret_mode]}.`, ms: RESULT_MS })
  }

  const pack = film.players.filter((player) => isWolfRole(player.role))
  const wolves = pack.map(({ id }) => id)
  const packText = [...pack]
    .sort((a, b) => a.seat - b.seat)
    .map(({ id, role, nickname }) => (role === 'werewolf' ? nickname : withRole(id)))
    .join(', ')
  const traitor = holder('traitor')
  shoot({
    caption:
      traitor === null
        ? `Sói của ván này: ${packText}.`
        : `Sói của ván này: ${packText}. Kẻ phản bội: ${name(traitor)}.`,
    focus: traitor === null ? wolves : [...wolves, traitor],
    ms: RESULT_MS,
  })

  for (const entry of trimChats(film.entries, MAX_CHATS_IN_A_ROW)) {
    switch (entry.kind) {
      case 'chat':
        showChat(entry)
        break
      case 'headhunter_target':
        showContract(entry)
        break
      case 'lovers_paired':
        showLovers(entry)
        break
      case 'night':
        showNight(entry)
        break
      case 'holy_water':
        showHolyWater(entry)
        break
      case 'vote':
        showVote(entry)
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
