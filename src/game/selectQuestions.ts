import type { Question } from './types'

type Random = () => number

function shuffle<T>(items: T[], random: Random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Wählt reihum aus jedem Genre eine Frage, damit die Mischung bunt bleibt. */
function mixGenres(pool: Question[], count: number, random: Random): Question[] {
  const byGenre = new Map<string, Question[]>()
  for (const question of shuffle(pool, random)) {
    const group = byGenre.get(question.genre)
    if (group) group.push(question)
    else byGenre.set(question.genre, [question])
  }
  const groups = shuffle([...byGenre.values()], random)
  const picked: Question[] = []
  const target = Math.min(count, pool.length)
  for (let turn = 0; picked.length < target; turn++) {
    const next = groups[turn % groups.length].pop()
    if (next) picked.push(next)
  }
  return picked
}

export interface Selection {
  ids: string[]
  /** true, wenn der Katalog durch war und Fragen wiederholt werden. */
  historyReset: boolean
}

export function selectQuestions(
  catalogue: Question[],
  count: number,
  playedIds: ReadonlySet<string>,
  random: Random = Math.random,
): Selection {
  const fresh = catalogue.filter((q) => !playedIds.has(q.id))
  const picked = mixGenres(fresh, count, random)
  const missing = Math.min(count, catalogue.length) - picked.length
  if (missing > 0) {
    const old = catalogue.filter((q) => playedIds.has(q.id))
    picked.push(...mixGenres(old, missing, random))
  }
  return { ids: shuffle(picked, random).map((q) => q.id), historyReset: missing > 0 }
}
