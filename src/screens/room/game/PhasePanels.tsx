import { useState } from 'react'
import { Button } from '../../../components/Button'
import { ErrorText } from '../../../components/Field'
import { Portrait } from '../../../components/Portrait'
import { Heading } from '../../../components/Title'
import { hasFilm } from '../../../film/build-film'
import { playFilm } from '../../../film/film-store'
import {
  NO_WINNER_TEXT,
  ROLE_DESCRIPTIONS,
  ROLE_NAMES,
  WINNER_TEXT,
  roleName,
} from '../../../game/labels'
import { packNames } from '../../../game/pack'
import { bySeat, playerDirectory } from '../../../game/players'
import { isDaytimeAction, isSpinPrompt, isTargetAction } from '../../../game/prompt'
import { knowsWolfTeam } from '../../../game/role-review'
import type { RoleView } from '../../../protocol/generated/RoleView'
import type { StateView } from '../../../protocol/generated/StateView'
import type { TrapOutcomeView } from '../../../protocol/generated/TrapOutcomeView'
import { useRoom } from '../../../store/room-store'
import { useCommand } from '../room-commands'
import { LazyRoleCard3D } from '../../../scene/LazyRoleCard3D'
import { SpinPrompt } from './SpinPrompt'
import { TargetPrompt } from './TargetPrompt'
import styles from './PhasePanels.module.css'

export function RoleFacts({ view, role }: { view: StateView; role: RoleView }) {
  const { turned, knowledge } = view.you
  const contract = knowledge?.headhunter ?? null
  const team = knowledge?.wolf_team ?? []
  const hexed = knowledge?.hexed ?? null
  const directory = playerDirectory(view.players)
  return (
    <div className={styles.stack} role="status">
      <p className={styles.srOnly}>Vai của bạn: {roleName(role, turned)}</p>
      {role === 'half_wolf' && turned && (
        <p className={styles.highlight}>Bạn đã hóa Sói và thuộc phe Sói.</p>
      )}
      {knowsWolfTeam(role, turned) && (
        <p className={styles.highlight}>
          {team.length === 0
            ? 'Bạn là Sói duy nhất.'
            : `Đồng đội Sói: ${packNames(team, knowledge?.wolf_roles ?? {}, directory)}.`}
        </p>
      )}
      {hexed !== null && <p className={styles.highlight}>Đang bị yểm: {directory.name(hexed)}.</p>}
      {role === 'traitor' && team.length > 0 && (
        <p className={styles.highlight}>Sói trong làng: {directory.names(team)}.</p>
      )}
      {contract !== null && (
        <p className={styles.highlight}>
          {contract.joined_village
            ? `Mục tiêu ${directory.name(contract.target)} đã chết, bạn thuộc phe Dân.`
            : `Mục tiêu của bạn: ${directory.name(contract.target)}.`}
        </p>
      )}
      <p className={styles.text}>{ROLE_DESCRIPTIONS[role]}</p>
    </div>
  )
}

export function RoleReveal({ view }: { view: StateView }) {
  const [revealed, setRevealed] = useState(false)
  const ready = useCommand()
  const role = view.you.role
  const prompt = view.prompt?.action === 'ready' ? view.prompt : null

  if (role === null) {
    return <p className={styles.text}>Mọi người đang xem vai của mình.</p>
  }

  return (
    <div className={styles.stack}>
      <div className={styles.card}>
        <LazyRoleCard3D
          role={role}
          title={ROLE_NAMES[role]}
          revealed={revealed}
          onFlip={() => setRevealed((value) => !value)}
        />
      </div>
      {revealed ? (
        <RoleFacts view={view} role={role} />
      ) : (
        <p className={styles.text}>Che màn hình rồi chạm vào thẻ để xem vai của bạn.</p>
      )}
      <div className={styles.actions}>
        <Button variant="secondary" size="sm" onClick={() => setRevealed((value) => !value)}>
          {revealed ? 'Úp thẻ' : 'Lật thẻ'}
        </Button>
        {prompt &&
          (prompt.submitted ? (
            <p className={styles.waiting} role="status">
              Đã sẵn sàng. Chờ mọi người…
            </p>
          ) : (
            <Button
              size="sm"
              busy={ready.pending}
              onClick={() => void ready.send({ type: 'ready' })}
            >
              Sẵn sàng
            </Button>
          ))}
      </div>
      <ErrorText>{ready.error}</ErrorText>
    </div>
  )
}

function idleText(view: StateView): string | null {
  if (view.moderator !== null) {
    return 'Bạn đang làm quản trò đứng ngoài.'
  }
  if (!view.you.alive) {
    return 'Bạn đã chết. Hãy giữ im lặng và theo dõi ván.'
  }
  return null
}

function IdleText({ view }: { view: StateView }) {
  const text = idleText(view)
  return text === null ? null : <p className={styles.text}>{text}</p>
}

export function NightPanel({ view }: { view: StateView }) {
  const prompt = view.prompt
  if (prompt && isTargetAction(prompt.action)) {
    const key = `${view.phase.night}-${view.phase.step}-${prompt.action}`
    if (isSpinPrompt(prompt)) {
      return <SpinPrompt key={key} view={view} prompt={prompt} action={prompt.action} />
    }
    return <TargetPrompt key={key} view={view} prompt={prompt} action={prompt.action} />
  }
  return <p className={styles.text}>{idleText(view) ?? 'Chờ tới lượt tiếp theo…'}</p>
}

type DeathListProps = {
  readonly view: StateView
  readonly title: string
  readonly deaths: readonly string[]
}

function DeathList({ view, title, deaths }: DeathListProps) {
  const directory = playerDirectory(view.players)
  const hideRoles =
    view.you.cheat !== null &&
    !view.room.settings.reveal_role_on_death &&
    view.phase.kind !== 'game_over'
  return (
    <div className={styles.stack}>
      <p className={styles.text}>{title}</p>
      <ul className={styles.deaths}>
        {deaths.map((id) => {
          const player = directory.get(id)
          const role = hideRoles ? null : (player?.role ?? null)
          return (
            <li key={id} className={styles.death}>
              <span>{directory.name(id)}</span>
              {role !== null && (
                <span className={styles.role}>{roleName(role, player?.turned ?? false)}</span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Deaths({ view, empty }: { view: StateView; empty: string | null }) {
  const deaths = view.phase.last_deaths
  if (deaths.length === 0) {
    return empty === null ? null : <p className={styles.text}>{empty}</p>
  }
  return <DeathList view={view} title="Người vừa chết:" deaths={deaths} />
}

export function HolyWaterDeaths({ view }: { view: StateView }) {
  const deaths = view.phase.holy_water_deaths
  return deaths.length === 0 ? null : (
    <DeathList view={view} title="Nước thánh đã lấy mạng:" deaths={deaths} />
  )
}

function VillageHunch({ view }: { view: StateView }) {
  const suspects = view.phase.suspects
  if (suspects.length === 0) {
    return null
  }
  return (
    <p className={styles.highlight}>
      Đêm qua làng nghi {playerDirectory(view.players).names(suspects)} nhất.
    </p>
  )
}

export const BEAR_GROWL_TEXT = 'Gấu gầm! Có Sói đang ngồi sát bên Người nuôi gấu.'

function BearGrowl({ view }: { view: StateView }) {
  return view.phase.bear_growl ? <p className={styles.highlight}>{BEAR_GROWL_TEXT}</p> : null
}

export function DawnPanel({ view }: { view: StateView }) {
  return (
    <div className={styles.stack}>
      <Deaths view={view} empty="Đêm qua không ai chết." />
      <BearGrowl view={view} />
      <VillageHunch view={view} />
      <IdleText view={view} />
    </div>
  )
}

export function DiscussionPanel({ view }: { view: StateView }) {
  const prompt = view.prompt
  return (
    <div className={styles.stack}>
      <p className={styles.text}>
        Mọi người thảo luận trực tiếp, tìm ra Sói rồi chuẩn bị bỏ phiếu.
      </p>
      <HolyWaterDeaths view={view} />
      <Deaths view={view} empty={null} />
      <BearGrowl view={view} />
      <VillageHunch view={view} />
      <IdleText view={view} />
      {prompt !== null && isDaytimeAction(prompt.action) && isTargetAction(prompt.action) && (
        <TargetPrompt key={prompt.action} view={view} prompt={prompt} action={prompt.action} />
      )}
    </div>
  )
}

export function GameOverPanel({ view }: { view: StateView }) {
  const back = useCommand()
  const film = useRoom((state) => state.film?.view ?? null)
  const result = view.phase.result
  const winners = new Set(result?.winners ?? [])
  const youAreHost = view.room.host_id === view.you.player_id
  const host = view.players.find((player) => player.is_host)
  const players = view.players.filter((player) => !player.is_spectator).sort(bySeat)

  return (
    <div className={styles.stack}>
      <Heading>{result?.winner ? WINNER_TEXT[result.winner] : NO_WINNER_TEXT}</Heading>
      <ul className={styles.results}>
        {players.map((player) => (
          <li
            key={player.id}
            className={winners.has(player.id) ? `${styles.result} ${styles.winner}` : styles.result}
          >
            <Portrait seat={player.seat} playerId={player.id} dead={!player.alive} />
            <span className={styles.person}>
              <span className={player.alive ? undefined : styles.dead}>{player.nickname}</span>
              {player.role !== null && (
                <span className={styles.role}>{roleName(player.role, player.turned)}</span>
              )}
            </span>
            <span className={styles.mark}>{winners.has(player.id) ? 'Thắng' : ''}</span>
          </li>
        ))}
      </ul>
      {film !== null && hasFilm(film) && (
        <Button variant="secondary" onClick={() => playFilm(film, result)}>
          Xem lại cuốn phim sự thật
        </Button>
      )}
      {youAreHost ? (
        <Button busy={back.pending} onClick={() => void back.send({ type: 'return_to_lobby' })}>
          Về phòng chờ
        </Button>
      ) : (
        <p className={styles.text}>Chờ {host?.nickname ?? 'chủ phòng'} mở ván mới…</p>
      )}
      <ErrorText>{back.error}</ErrorText>
    </div>
  )
}

export function TurnedNotice({ view }: { view: StateView }) {
  const [dismissed, setDismissed] = useState(false)
  const { role, turned, alive, knowledge } = view.you
  if (role !== 'half_wolf' || !turned || !alive || dismissed || view.room.status !== 'in_game') {
    return null
  }
  const team = knowledge?.wolf_team ?? []
  const directory = playerDirectory(view.players)
  return (
    <div className={styles.notice} role="status">
      <p className={styles.noticeText}>
        Đêm qua bạn bị Sói cắn và đã <strong>hóa Sói</strong>. Từ đêm nay bạn thức dậy cùng bầy Sói
        và thuộc phe Sói.
        {team.length > 0 && (
          <> Đồng đội: {packNames(team, knowledge?.wolf_roles ?? {}, directory)}.</>
        )}
      </p>
      <Button variant="secondary" size="sm" onClick={() => setDismissed(true)}>
        Đã hiểu
      </Button>
    </div>
  )
}

export function ElderNotice({ view }: { view: StateView }) {
  const [dismissed, setDismissed] = useState(false)
  const { role, alive, knowledge } = view.you
  if (
    role !== 'elder' ||
    knowledge?.elder_bitten !== true ||
    !alive ||
    dismissed ||
    view.room.status !== 'in_game'
  ) {
    return null
  }
  return (
    <div className={styles.notice} role="status">
      <p className={styles.noticeText}>
        Bạn đã bị Sói cắn trúng nhưng <strong>vẫn sống sót</strong>. Cả làng chỉ thấy không ai chết.
        Lần bị cắn trúng tiếp theo bạn sẽ chết.
      </p>
      <Button variant="secondary" size="sm" onClick={() => setDismissed(true)}>
        Đã hiểu
      </Button>
    </div>
  )
}

export function CharmedNotice({ view }: { view: StateView }) {
  const [dismissed, setDismissed] = useState(false)
  const { player_id: youId, alive, knowledge } = view.you
  const charmed = knowledge?.charmed ?? []
  if (!charmed.includes(youId) || !alive || dismissed || view.room.status !== 'in_game') {
    return null
  }
  return (
    <div className={styles.notice} role="status">
      <p className={styles.noticeText}>
        Bạn đã bị <strong>Kẻ thổi sáo mê hoặc</strong>, nhưng vẫn giữ vai và năng lực của mình. Đã
        bị mê hoặc: {playerDirectory(view.players).names(charmed)}. Kẻ thổi sáo thắng khi mọi người
        khác còn sống đều bị mê hoặc.
      </p>
      <Button variant="secondary" size="sm" onClick={() => setDismissed(true)}>
        Đã hiểu
      </Button>
    </div>
  )
}

const TRAP_OUTCOME_TEXT: Record<TrapOutcomeView, string> = {
  killed_wolf: 'Bẫy của bạn đã nổ: người có bẫy được cứu và một Sói đã chết.',
  blocked_kill:
    'Bẫy của bạn đã chặn một đòn không phải của Sói. Người có bẫy được cứu, bẫy đã biến mất.',
}

function TrapOutcomeNotice({ outcome }: { outcome: TrapOutcomeView }) {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) {
    return null
  }
  return (
    <div className={styles.notice} role="status">
      <p className={styles.noticeText}>{TRAP_OUTCOME_TEXT[outcome]}</p>
      <Button variant="secondary" size="sm" onClick={() => setDismissed(true)}>
        Đã hiểu
      </Button>
    </div>
  )
}

export function TrapNotice({ view }: { view: StateView }) {
  const outcome = view.you.knowledge?.trap_outcome ?? null
  if (outcome === null || view.room.status !== 'in_game') {
    return null
  }
  return <TrapOutcomeNotice outcome={outcome} />
}

export function HeadhunterNotice({ view }: { view: StateView }) {
  const [dismissed, setDismissed] = useState(false)
  const contract = view.you.knowledge?.headhunter ?? null
  if (!contract?.joined_village || dismissed || view.room.status !== 'in_game') {
    return null
  }
  return (
    <div className={styles.notice} role="status">
      <p className={styles.noticeText}>
        Mục tiêu <strong>{playerDirectory(view.players).name(contract.target)}</strong> đã chết mà
        không phải do bị treo cổ. Từ giờ bạn <strong>thuộc phe Dân</strong>: Dân thắng là bạn thắng,
        kể cả khi bạn đã chết.
      </p>
      <Button variant="secondary" size="sm" onClick={() => setDismissed(true)}>
        Đã hiểu
      </Button>
    </div>
  )
}

export const POWERS_LOST_TEXT =
  'Làng đã treo cổ Già làng. Tiên tri, Bảo vệ, Phù thủy, Thợ săn, Người nuôi gấu, Thợ săn quái thú, Thám tử và Mục Sư mất năng lực tới hết ván.'

export function PowersLostNotice({ view }: { view: StateView }) {
  const [dismissed, setDismissed] = useState(false)
  if (!view.phase.powers_lost || dismissed || view.room.status !== 'in_game') {
    return null
  }
  return (
    <div className={styles.notice} role="status">
      <p className={styles.noticeText}>{POWERS_LOST_TEXT}</p>
      <Button variant="secondary" size="sm" onClick={() => setDismissed(true)}>
        Đã hiểu
      </Button>
    </div>
  )
}

export function LoverNotice({ view }: { view: StateView }) {
  const [dismissed, setDismissed] = useState<string | null>(null)
  const loverId = view.you.lover_id
  if (loverId === null || loverId === dismissed || view.room.status !== 'in_game') {
    return null
  }
  const directory = playerDirectory(view.players)
  return (
    <div className={styles.notice} role="status">
      <p className={styles.noticeText}>
        Bạn và <strong>{directory.name(loverId)}</strong> là cặp đôi. Một người chết thì người kia
        chết theo.
      </p>
      <Button variant="secondary" size="sm" onClick={() => setDismissed(loverId)}>
        Đã hiểu
      </Button>
    </div>
  )
}
