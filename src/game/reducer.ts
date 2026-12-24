import { MAX_HINTS } from './scoring'
import type { GameState } from './types'

export const initialState: GameState = {
  phase: 'setup',
  players: [],
  questionIds: [],
  index: 0,
  hintsShown: 0,
  rounds: [],
}

export type Action =
  | { type: 'addPlayer'; id: string; name: string }
  | { type: 'removePlayer'; id: string }
  | { type: 'start'; questionIds: string[] }
  | { type: 'showHint' }
  | { type: 'reveal' }
  | { type: 'toggleWinner'; playerId: string }
  | { type: 'next' }
  | { type: 'finish' }
  | { type: 'newGame' }

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'addPlayer': {
      const name = action.name.trim()
      const taken = state.players.some((p) => p.name.toLowerCase() === name.toLowerCase())
      if (state.phase !== 'setup' || !name || taken) return state
      return { ...state, players: [...state.players, { id: action.id, name }] }
    }
    case 'removePlayer':
      if (state.phase !== 'setup') return state
      return { ...state, players: state.players.filter((p) => p.id !== action.id) }
    case 'start':
      if (state.phase !== 'setup' || !state.players.length || !action.questionIds.length) return state
      return { ...state, phase: 'round', questionIds: action.questionIds, index: 0, hintsShown: 0, rounds: [] }
    case 'showHint':
      if (state.phase !== 'round') return state
      return { ...state, hintsShown: Math.min(state.hintsShown + 1, MAX_HINTS) }
    case 'reveal': {
      if (state.phase !== 'round') return state
      const round = { questionId: state.questionIds[state.index], hintsShown: state.hintsShown, winners: [] }
      return { ...state, phase: 'reveal', rounds: [...state.rounds, round] }
    }
    case 'toggleWinner': {
      if (state.phase !== 'reveal') return state
      const rounds = state.rounds.map((round, i) => {
        if (i !== state.rounds.length - 1) return round
        const winners = round.winners.includes(action.playerId)
          ? round.winners.filter((id) => id !== action.playerId)
          : [...round.winners, action.playerId]
        return { ...round, winners }
      })
      return { ...state, rounds }
    }
    case 'next':
      if (state.phase !== 'reveal') return state
      if (state.index + 1 >= state.questionIds.length) return { ...state, phase: 'results' }
      return { ...state, phase: 'round', index: state.index + 1, hintsShown: 0 }
    case 'finish':
      return state.phase === 'setup' ? state : { ...state, phase: 'results' }
    case 'newGame':
      return { ...initialState, players: state.players }
  }
}
