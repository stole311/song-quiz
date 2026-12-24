import { initialState } from './reducer'
import type { GameState } from './types'

const STATE_KEY = 'song-quiz:state'
const PLAYED_KEY = 'song-quiz:played'

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ohne Speicher (z. B. privater Modus) läuft das Spiel trotzdem.
  }
}

export function loadState(knownIds: ReadonlySet<string>): GameState {
  const saved = read(STATE_KEY) as GameState | null
  const valid =
    saved !== null &&
    Array.isArray(saved.players) &&
    Array.isArray(saved.rounds) &&
    Array.isArray(saved.questionIds) &&
    saved.questionIds.every((id) => knownIds.has(id))
  return valid ? saved : initialState
}

export const saveState = (state: GameState) => write(STATE_KEY, state)

export function loadPlayed(): Set<string> {
  const saved = read(PLAYED_KEY)
  return new Set(Array.isArray(saved) ? (saved as string[]) : [])
}

export const savePlayed = (ids: Set<string>) => write(PLAYED_KEY, [...ids])
