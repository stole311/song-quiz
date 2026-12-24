import { standings } from '../game/scoring'
import type { Player, RoundResult } from '../game/types'

export default function Scoreboard({ players, rounds }: { players: Player[]; rounds: RoundResult[] }) {
  return (
    <section className="card">
      <h2>Punktestand</h2>
      <ol className="list">
        {standings(players, rounds).map((entry) => (
          <li key={entry.id}>
            <span>{entry.rank}. {entry.name}</span>
            <strong>{entry.score}</strong>
          </li>
        ))}
      </ol>
    </section>
  )
}
