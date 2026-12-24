import { useState, type Dispatch, type FormEvent } from 'react'
import type { Action } from '../game/reducer'
import type { Player } from '../game/types'

interface Props {
  players: Player[]
  available: number
  dispatch: Dispatch<Action>
  onStart: (count: number) => void
}

export default function Setup({ players, available, dispatch, onStart }: Props) {
  const [name, setName] = useState('')
  const [count, setCount] = useState('10')
  const rounds = Number(count)
  const validCount = Number.isInteger(rounds) && rounds >= 1 && rounds <= available

  const addPlayer = (event: FormEvent) => {
    event.preventDefault()
    dispatch({ type: 'addPlayer', id: crypto.randomUUID(), name })
    setName('')
  }

  return (
    <>
      <h1>🎵 Song-Quiz</h1>

      <section className="card">
        <h2>Spieler</h2>
        <form className="row" onSubmit={addPlayer}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Name" maxLength={30} />
          <button type="submit" disabled={!name.trim()}>Hinzufügen</button>
        </form>
        <ul className="list">
          {players.map((player) => (
            <li key={player.id}>
              <span>{player.name}</span>
              <button className="quiet" onClick={() => dispatch({ type: 'removePlayer', id: player.id })}>
                Entfernen
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Anzahl Fragen</h2>
        <div className="row">
          {[5, 10, 20].map((n) => (
            <button key={n} className={rounds === n ? 'selected' : 'quiet'} disabled={n > available} onClick={() => setCount(String(n))}>
              {n}
            </button>
          ))}
          <input type="number" min={1} max={available} value={count} onChange={(e) => setCount(e.target.value)} aria-label="Eigene Anzahl" />
        </div>
        <p className="muted">{available} Fragen im Katalog</p>
      </section>

      <button className="primary" disabled={!players.length || !validCount} onClick={() => onStart(rounds)}>
        Spiel starten
      </button>
      {!players.length && <p className="muted">Lege zuerst mindestens einen Spieler an.</p>}
    </>
  )
}
