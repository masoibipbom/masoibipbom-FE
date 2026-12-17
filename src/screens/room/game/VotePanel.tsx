import { Button } from '../../../components/Button'
import { ErrorText } from '../../../components/Field'
import { Portrait } from '../../../components/Portrait'
import { bySeat, playerDirectory } from '../../../game/players'
import { tallyVotes } from '../../../game/votes'
import type { StateView } from '../../../protocol/generated/StateView'
import { useCommand } from '../room-commands'
import { KnownName } from './KnownName'
import { HolyWaterDeaths } from './PhasePanels'
import styles from './VotePanel.module.css'

export function VotePanel({ view }: { view: StateView }) {
  const { send, pending, error } = useCommand()
  const directory = playerDirectory(view.players)
  const votes = view.phase.votes
  const tally = tallyVotes(votes, directory.seat)
  const youId = view.you.player_id
  const prompt = view.prompt?.action === 'vote' ? view.prompt : null
  const targets = new Set(prompt?.targets ?? [])
  const hasVoted = votes !== null && youId in votes
  const myVote = votes?.[youId] ?? null
  const candidates = view.players.filter((player) => player.alive && !player.is_spectator)
  candidates.sort(bySeat)

  return (
    <div className={styles.vote}>
      <HolyWaterDeaths view={view} />
      <p className={styles.title}>
        {prompt ? 'Chạm vào tên để bỏ phiếu. Đổi được tới khi hết giờ' : 'Mọi người đang bỏ phiếu'}
      </p>
      <ul className={styles.list}>
        {candidates.map((player) => {
          const voters = tally.byTarget.get(player.id) ?? []
          return (
            <li key={player.id} className={styles.row}>
              <Button
                variant="secondary"
                size="sm"
                className={styles.target}
                aria-pressed={hasVoted && myVote === player.id}
                disabled={!prompt || !targets.has(player.id) || pending}
                onClick={() => void send({ type: 'vote', data: { target: player.id } })}
              >
                <Portrait seat={player.seat} playerId={player.id} />
                <span className={styles.name}>
                  <KnownName you={view.you} playerId={player.id} name={player.nickname} />
                  {player.id === youId && <span className={styles.you}> (bạn)</span>}
                </span>
              </Button>
              <span className={styles.count} aria-label={`${voters.length} phiếu`}>
                {voters.length}
              </span>
              <span className={styles.voters}>{directory.names(voters)}</span>
            </li>
          )
        })}
      </ul>
      {prompt && (
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={hasVoted && myVote === null}
          disabled={pending}
          onClick={() => void send({ type: 'vote', data: { target: null } })}
        >
          Bỏ phiếu trắng
        </Button>
      )}
      {tally.abstained.length > 0 && (
        <p className={styles.note}>Bỏ phiếu trắng: {directory.names(tally.abstained)}</p>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  )
}
