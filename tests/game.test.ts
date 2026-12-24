import { describe, expect, it } from 'vitest'
import { initialState, reducer, type Action } from '../src/game/reducer'
import { pointsFor, standings } from '../src/game/scoring'
import { selectQuestions } from '../src/game/selectQuestions'
import type { GameState, Question } from '../src/game/types'

const run = (actions: Action[], from: GameState = initialState) => actions.reduce(reducer, from)

const started = run([
  { type: 'addPlayer', id: 'a', name: 'Anna' },
  { type: 'addPlayer', id: 'b', name: 'Ben' },
  { type: 'start', questionIds: ['q1', 'q2'] },
])

const make = (id: string, genre: string): Question => ({
  id, genre, artist: 'x', title: id, year: 2000, lang: 'de', question: '', hint1: '', hint2: '', videoId: 'v',
})
const pool = [make('1', 'Pop'), make('2', 'Pop'), make('3', 'Pop'), make('4', 'Rock'), make('5', 'Indie')]

describe('Punkte', () => {
  it('staffelt nach Hinweisen', () => {
    expect([0, 1, 2].map(pointsFor)).toEqual([3, 2, 1])
  })

  it('vergibt Punkte an mehrere Spieler oder niemanden', () => {
    const state = run(
      [
        { type: 'showHint' },
        { type: 'reveal' },
        { type: 'toggleWinner', playerId: 'a' },
        { type: 'toggleWinner', playerId: 'b' },
        { type: 'next' },
        { type: 'reveal' },
        { type: 'next' },
      ],
      started,
    )
    expect(state.phase).toBe('results')
    expect(standings(state.players, state.rounds).map((s) => s.score)).toEqual([2, 2])
  })

  it('zählt bei geänderter Auswahl nicht doppelt', () => {
    const toggle: Action = { type: 'toggleWinner', playerId: 'a' }
    const state = run([{ type: 'reveal' }, toggle, toggle, toggle], started)
    expect(standings(state.players, state.rounds)[0]).toMatchObject({ id: 'a', score: 3, correct: 1 })
  })

  it('gibt bei Gleichstand denselben Platz', () => {
    const players = ['a', 'b', 'c'].map((id) => ({ id, name: id }))
    const table = standings(players, [{ questionId: 'q', hintsShown: 0, winners: ['a', 'b'] }])
    expect(table.map((s) => s.rank)).toEqual([1, 1, 3])
  })
})

describe('Spielzustand', () => {
  it('lehnt leere und doppelte Namen ab', () => {
    const state = run([
      { type: 'addPlayer', id: 'a', name: ' Anna ' },
      { type: 'addPlayer', id: 'b', name: 'anna' },
      { type: 'addPlayer', id: 'c', name: '  ' },
    ])
    expect(state.players).toEqual([{ id: 'a', name: 'Anna' }])
  })

  it('startet ein neues Spiel mit denselben Spielern', () => {
    const state = run([{ type: 'finish' }, { type: 'newGame' }], started)
    expect(state).toEqual({ ...initialState, players: started.players })
  })
})

describe('Fragenauswahl', () => {
  it('wiederholt nichts, solange der Katalog reicht', () => {
    const { ids, historyReset } = selectQuestions(pool, 3, new Set(['1', '4']))
    expect(ids.sort()).toEqual(['2', '3', '5'])
    expect(historyReset).toBe(false)
  })

  it('füllt mit gespielten Fragen auf, wenn der Rest nicht reicht', () => {
    const { ids, historyReset } = selectQuestions(pool, 4, new Set(['1', '2', '3']))
    expect(ids).toEqual(expect.arrayContaining(['4', '5']))
    expect(new Set(ids).size).toBe(4)
    expect(historyReset).toBe(true)
  })

  it('mischt die Genres', () => {
    const { ids } = selectQuestions(pool, 3, new Set())
    const genres = ids.map((id) => pool.find((q) => q.id === id)!.genre)
    expect(new Set(genres).size).toBe(3)
  })
})
