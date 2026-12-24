import type { Dispatch } from 'react'
import { questionById } from '../data/catalogue'
import type { Action } from '../game/reducer'
import { standings } from '../game/scoring'
import type { GameState } from '../game/types'

export default function Results({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const table = standings(state.players, state.rounds)
  const winners = table.filter((entry) => entry.rank === 1 && entry.score > 0)
  const unsolved = state.rounds.filter((round) => !round.winners.length).length
  const names = (ids: string[]) =>
    state.players.filter((p) => ids.includes(p.id)).map((p) => p.name).join(', ')

  return (
    <>
      <h1>
        {winners.length === 0
          ? 'Diesmal gab es keine Punkte'
          : winners.length === 1
            ? `🏆 ${winners[0].name} gewinnt!`
            : `🏆 Unentschieden: ${winners.map((w) => w.name).join(' & ')}`}
      </h1>
      <p>
        {state.rounds.length} Songs gespielt, {state.rounds.length - unsolved} erraten, {unsolved} ungelöst.
      </p>

      <section className="card">
        <h2>Punkte pro Spieler</h2>
        <ol className="list">
          {table.map((entry) => (
            <li key={entry.id}>
              <span>{entry.rank}. {entry.name} <span className="muted">({entry.correct} richtig)</span></span>
              <strong>{entry.score}</strong>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h2>Die Songs</h2>
        <ol className="list">
          {state.rounds.map((round) => {
            const question = questionById.get(round.questionId)
            return (
              <li key={round.questionId}>
                <span>{question?.title} – {question?.artist}</span>
                <span className="muted">{names(round.winners) || 'niemand'}</span>
              </li>
            )
          })}
        </ol>
      </section>

      <button className="primary" onClick={() => dispatch({ type: 'newGame' })}>Neues Spiel</button>
    </>
  )
}
