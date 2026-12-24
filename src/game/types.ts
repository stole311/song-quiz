export interface Question {
  id: string
  artist: string
  title: string
  year: number
  genre: string
  lang: string
  question: string
  hint1: string
  hint2: string
  videoId: string
}

export interface Player {
  id: string
  name: string
}

export interface RoundResult {
  questionId: string
  hintsShown: number
  winners: string[]
}

export type Phase = 'setup' | 'round' | 'reveal' | 'results'

export interface GameState {
  phase: Phase
  players: Player[]
  questionIds: string[]
  index: number
  hintsShown: number
  rounds: RoundResult[]
}
