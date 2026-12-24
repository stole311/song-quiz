import type { Player, RoundResult } from './types'

export const MAX_HINTS = 2

export const pointsFor = (hintsShown: number): number => 3 - Math.min(hintsShown, MAX_HINTS)

export interface Standing extends Player {
  score: number
  correct: number
  /** Gleiche Punktzahl bedeutet gleicher Platz (1, 1, 3). */
  rank: number
}

export function standings(players: Player[], rounds: RoundResult[]): Standing[] {
  const totals = players.map((player) => {
    const won = rounds.filter((round) => round.winners.includes(player.id))
    const score = won.reduce((sum, round) => sum + pointsFor(round.hintsShown), 0)
    return { ...player, score, correct: won.length }
  })
  totals.sort((a, b) => b.score - a.score)
  return totals.map((entry) => ({
    ...entry,
    rank: 1 + totals.filter((other) => other.score > entry.score).length,
  }))
}
