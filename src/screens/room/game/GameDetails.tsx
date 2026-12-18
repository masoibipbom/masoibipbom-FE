import type { ReactNode } from 'react'
import { SkullIcon } from '../../../components/SkullIcon'
import {
  ALIGNMENT_TEXT,
  ROLE_NAMES,
  SECRET_MODE_NAMES,
  roleName,
  sameSideText,
} from '../../../game/labels'
import { COUPLE_COLOR, PACK_COLOR, nameColor } from '../../../game/name-color'
import { biterNames, packNames } from '../../../game/pack'
import { type PlayerDirectory, bySeat, playerDirectory } from '../../../game/players'
import { ROLES_LOSING_POWER } from '../../../game/role-guide'
import type { DetectiveResultView } from '../../../protocol/generated/DetectiveResultView'
import type { HeadhunterView } from '../../../protocol/generated/HeadhunterView'
import type { ModeratorView } from '../../../protocol/generated/ModeratorView'
import type { SeerResultView } from '../../../protocol/generated/SeerResultView'
import type { StateView } from '../../../protocol/generated/StateView'
import type { WitchView } from '../../../protocol/generated/WitchView'
import styles from './GameDetails.module.css'

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.fact}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

function witchText(witch: WitchView): string {
  const save = witch.save_used ? 'đã dùng bình cứu' : 'còn bình cứu'
  const poison = witch.poison_used ? 'đã dùng bình độc' : 'còn bình độc'
  return `${save}, ${poison}`
}

function contractText(contract: HeadhunterView, directory: PlayerDirectory): string {
  const target = directory.name(contract.target)
  return contract.joined_village ? `${target} đã chết, về phe Dân` : target
}

function SeerResults({
  results,
  directory,
}: {
  results: readonly SeerResultView[]
  directory: PlayerDirectory
}) {
  return (
    <>
      {results
        .map((result) => `${directory.name(result.target)}: ${ALIGNMENT_TEXT[result.alignment]}`)
        .join(' · ')}
    </>
  )
}

function DetectiveResults({
  results,
  directory,
}: {
  results: readonly DetectiveResultView[]
  directory: PlayerDirectory
}) {
  return (
    <>
      {results
        .map((result) => `${directory.names(result.targets)}: ${sameSideText(result.same_side)}`)
        .join(' · ')}
    </>
  )
}

export function YouPanel({ view }: { view: StateView }) {
  const directory = playerDirectory(view.players)
  const { role, turned, lover_id: loverId, knowledge, alive } = view.you
  if (role === null) {
    return null
  }
  return (
    <dl className={styles.facts}>
      <Fact label="Vai của bạn">
        {roleName(role, turned)}
        {!alive && (
          <>
            {' '}
            <SkullIcon />
          </>
        )}
      </Fact>
      {loverId !== null && (
        <Fact label="Người yêu của bạn">
          <span style={{ color: COUPLE_COLOR }}>{directory.name(loverId)}</span>
        </Fact>
      )}
      {view.phase.powers_lost && ROLES_LOSING_POWER.has(role) && (
        <Fact label="Năng lực">Đã mất tới hết ván vì làng treo cổ Già làng</Fact>
      )}
      {knowledge !== null && knowledge.elder_bitten !== null && (
        <Fact label="Bị Sói cắn trúng">
          {knowledge.elder_bitten ? 'Đã sống sót một lần, lần sau sẽ chết' : 'Chưa lần nào'}
        </Fact>
      )}
      {knowledge !== null && knowledge.wolf_team.length > 0 && (
        <Fact label={role === 'traitor' ? 'Sói trong làng' : 'Đồng đội Sói'}>
          <span style={{ color: PACK_COLOR }}>
            {packNames(knowledge.wolf_team, knowledge.wolf_roles, directory)}
          </span>
        </Fact>
      )}
      {knowledge?.hexed && <Fact label="Đang bị yểm">{directory.name(knowledge.hexed)}</Fact>}
      {knowledge?.cupid_pair && (
        <Fact label="Cặp đôi">
          <span style={{ color: COUPLE_COLOR }}>{directory.names(knowledge.cupid_pair)}</span>
        </Fact>
      )}
      {knowledge !== null && knowledge.seer_results.length > 0 && (
        <Fact label="Kết quả soi">
          <SeerResults results={knowledge.seer_results} directory={directory} />
        </Fact>
      )}
      {knowledge !== null && knowledge.detective_results.length > 0 && (
        <Fact label="Kết quả điều tra">
          <DetectiveResults results={knowledge.detective_results} directory={directory} />
        </Fact>
      )}
      {knowledge !== null && knowledge.charmed.length > 0 && (
        <Fact label="Đã bị mê hoặc">{directory.names(knowledge.charmed)}</Fact>
      )}
      {knowledge?.witch && <Fact label="Bình thuốc">{witchText(knowledge.witch)}</Fact>}
      {knowledge?.guard_last_target && (
        <Fact label="Đêm trước bảo vệ">{directory.name(knowledge.guard_last_target)}</Fact>
      )}
      {knowledge?.hunter_target && (
        <Fact label="Đang nhắm">{directory.name(knowledge.hunter_target)}</Fact>
      )}
      {knowledge?.trap_target && (
        <Fact label="Đang có bẫy">{directory.name(knowledge.trap_target)}</Fact>
      )}
      {knowledge !== null && role === 'priest' && (
        <Fact label="Nước thánh">
          {knowledge.holy_water_target === null
            ? 'Chưa dùng'
            : `Đã vẩy lên ${directory.name(knowledge.holy_water_target)}`}
        </Fact>
      )}
      {knowledge?.headhunter && (
        <Fact label="Mục tiêu của bạn">{contractText(knowledge.headhunter, directory)}</Fact>
      )}
    </dl>
  )
}

function nameStyle(alive: boolean, isYou: boolean): string {
  if (!alive) {
    return `${styles.name} ${styles.dead}`
  }
  return isYou ? `${styles.name} ${styles.you}` : `${styles.name}`
}

export function GamePlayerList({ view }: { view: StateView }) {
  const youId = view.you.player_id
  const loverId = view.you.lover_id
  const team = new Set(view.you.knowledge?.wolf_team ?? [])
  const wolfRoles = view.you.knowledge?.wolf_roles ?? {}
  const hexed = view.you.knowledge?.hexed ?? null
  const couple = new Set(view.you.knowledge?.cupid_pair ?? [])
  const players = [...view.players].sort(bySeat)
  return (
    <ul className={styles.players}>
      {players.map((player) => (
        <li key={player.id} className={styles.player}>
          <span
            className={player.connected ? styles.online : styles.offline}
            aria-label={player.connected ? 'Đang kết nối' : 'Mất kết nối'}
          />
          <span className={styles.seat}>{player.seat + 1}</span>
          <span
            className={nameStyle(player.alive, player.id === youId)}
            style={{ color: nameColor(view.you, player.id) }}
          >
            {player.nickname}
          </span>
          {!player.alive && <SkullIcon />}
          {player.role !== null && player.id !== youId && (
            <span className={styles.tag}>{roleName(player.role, player.turned)}</span>
          )}
          {player.id === youId && <span className={styles.tag}>Bạn</span>}
          {player.id === loverId && <span className={styles.lover}>Người yêu</span>}
          {couple.has(player.id) && <span className={styles.lover}>Cặp đôi</span>}
          {team.has(player.id) && (
            <span className={styles.wolf}>{ROLE_NAMES[wolfRoles[player.id] ?? 'werewolf']}</span>
          )}
          {player.id === hexed && <span className={styles.tag}>Bị yểm</span>}
          {player.real_nickname !== null && player.real_nickname !== player.nickname && (
            <span className={styles.tag}>Tên thật: {player.real_nickname}</span>
          )}
          {player.is_host && <span className={styles.host}>Chủ phòng</span>}
          {player.is_spectator && <span className={styles.tag}>Đứng ngoài</span>}
        </li>
      ))}
    </ul>
  )
}

function NightFacts({ board, directory }: { board: ModeratorView; directory: PlayerDirectory }) {
  const night = board.night
  if (night === null) {
    return null
  }
  const wolfRoles = Object.fromEntries(
    Object.keys(night.wolf_choices).flatMap((wolf) => {
      const role = directory.get(wolf)?.role
      return role ? [[wolf, role] as const] : []
    }),
  )
  const wolfChoices = Object.entries(night.wolf_choices)
    .map(([wolf, target]) => {
      const second = night.wolf_second_choices[wolf]
      const targets =
        second === undefined ? directory.name(target) : directory.names([target, second])
      return `${biterNames([wolf], wolfRoles, directory)} → ${targets}`
    })
    .join(' · ')
  return (
    <>
      <Fact label="Đã gửi ở lượt này">
        {night.submitted.length > 0 ? directory.names(night.submitted) : 'Chưa ai'}
      </Fact>
      {night.cupid_pair && <Fact label="Cupid ghép">{directory.names(night.cupid_pair)}</Fact>}
      {night.guard_target && <Fact label="Bảo vệ chọn">{directory.name(night.guard_target)}</Fact>}
      {night.trap_target && <Fact label="Vừa đặt bẫy">{directory.name(night.trap_target)}</Fact>}
      {wolfChoices !== '' && <Fact label="Sói đang chọn">{wolfChoices}</Fact>}
      {night.bitten && (
        <Fact label="Sói chốt cắn">
          {night.second_bitten
            ? directory.names([night.bitten, night.second_bitten])
            : directory.name(night.bitten)}
        </Fact>
      )}
      {night.witch_save && <Fact label="Phù thủy">Dùng bình cứu</Fact>}
      {night.witch_poison && (
        <Fact label="Phù thủy đầu độc">{directory.name(night.witch_poison)}</Fact>
      )}
      {night.piper_targets.length > 0 && (
        <Fact label="Kẻ thổi sáo chọn">{directory.names(night.piper_targets)}</Fact>
      )}
    </>
  )
}

export function ModeratorBoard({
  view,
  title = 'Bảng quản trò',
}: {
  view: StateView
  title?: string
}) {
  const board = view.moderator
  if (board === null) {
    return null
  }
  const directory = playerDirectory(view.players)
  return (
    <section className={styles.board} aria-label={title}>
      <p className={styles.boardTitle}>{title}</p>
      <dl className={styles.facts}>
        {board.secret_mode !== null && (
          <Fact label="Túi mù ra">{SECRET_MODE_NAMES[board.secret_mode]}</Fact>
        )}
        <Fact label="Cặp đôi">{board.lovers ? directory.names(board.lovers) : 'Chưa ghép'}</Fact>
        <Fact label="Phù thủy">{witchText(board.witch)}</Fact>
        <Fact label="Đêm trước Bảo vệ">
          {board.guard_last_target ? directory.name(board.guard_last_target) : 'Không ai'}
        </Fact>
        {board.seer_results.length > 0 && (
          <Fact label="Tiên tri đã soi">
            <SeerResults results={board.seer_results} directory={directory} />
          </Fact>
        )}
        {board.detective_results.length > 0 && (
          <Fact label="Thám tử đã điều tra">
            <DetectiveResults results={board.detective_results} directory={directory} />
          </Fact>
        )}
        {board.charmed.length > 0 && (
          <Fact label="Đã bị mê hoặc">{directory.names(board.charmed)}</Fact>
        )}
        {board.hunter_target && (
          <Fact label="Thợ săn đang nhắm">{directory.name(board.hunter_target)}</Fact>
        )}
        {board.trap_target && (
          <Fact label="Bẫy đang canh">{directory.name(board.trap_target)}</Fact>
        )}
        {board.hexed && <Fact label="Đang bị yểm">{directory.name(board.hexed)}</Fact>}
        {board.holy_water_target && (
          <Fact label="Mục Sư đã vẩy nước thánh">{directory.name(board.holy_water_target)}</Fact>
        )}
        {board.headhunter && (
          <Fact label="Mục tiêu của Thợ săn người">
            {contractText(board.headhunter, directory)}
          </Fact>
        )}
        <NightFacts board={board} directory={directory} />
      </dl>
    </section>
  )
}
