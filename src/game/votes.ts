export type VoteTally = {
  readonly byTarget: ReadonlyMap<string, readonly string[]>
  readonly abstained: readonly string[]
}

export function tallyVotes(
  votes: Readonly<Record<string, string | null>> | null,
  seatOf: (id: string) => number,
): VoteTally {
  const byTarget = new Map<string, string[]>()
  const abstained: string[] = []
  const voters = Object.keys(votes ?? {}).sort((a, b) => seatOf(a) - seatOf(b))
  for (const voter of voters) {
    const target = votes?.[voter]
    if (target === undefined) {
      continue
    }
    if (target === null) {
      abstained.push(voter)
      continue
    }
    const list = byTarget.get(target)
    if (list) {
      list.push(voter)
    } else {
      byTarget.set(target, [voter])
    }
  }
  return { byTarget, abstained }
}
