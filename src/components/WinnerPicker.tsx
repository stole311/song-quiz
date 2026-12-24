import type { Player } from '../game/types'

interface Props {
  players: Player[]
  winners: string[]
  points: number
  onToggle: (playerId: string) => void
}

export default function WinnerPicker({ players, winners, points, onToggle }: Props) {
  return (
    <section className="card">
      <h2>Wer hatte es richtig? (+{points})</h2>
      <div className="row wrap">
        {players.map((player) => {
          const active = winners.includes(player.id)
          return (
            <button key={player.id} className={active ? 'selected' : 'quiet'} aria-pressed={active} onClick={() => onToggle(player.id)}>
              {active ? '✓ ' : ''}{player.name}
            </button>
          )
        })}
      </div>
      {!winners.length && <p className="muted">Niemand ausgewählt: keine Punkte in dieser Runde.</p>}
    </section>
  )
}
