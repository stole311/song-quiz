import type { Question } from '../game/types'

const blocks = import.meta.glob<Question[]>('./questions/*.json', { eager: true, import: 'default' })

/** Fragen ohne videoId bekommen beim Auflösen einen YouTube-Suchlink. */
export const catalogue: Question[] = Object.values(blocks).flat()

export const questionById = new Map(catalogue.map((q) => [q.id, q]))
