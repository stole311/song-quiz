import { describe, expect, it } from 'vitest'
import type { Question } from '../src/game/types'

const blocks = import.meta.glob<Question[]>('../src/data/questions/*.json', { eager: true, import: 'default' })
const all = Object.values(blocks).flat()

const words = (text: string) =>
  ` ${text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `

describe('Fragenkatalog', () => {
  it('hat alle Pflichtfelder', () => {
    const fields = ['id', 'artist', 'title', 'year', 'genre', 'lang', 'question', 'hint1', 'hint2'] as const
    const missing = all.flatMap((q) => fields.filter((f) => !q[f]).map((f) => `${q.id}: ${f}`))
    expect(missing).toEqual([])
  })

  it('hat eindeutige IDs, Songs und Videos', () => {
    for (const key of [(q: Question) => q.id, (q: Question) => words(q.artist + q.title), (q: Question) => q.videoId]) {
      const values = all.map(key)
      expect(values.filter((v, i) => v && values.indexOf(v) !== i)).toEqual([])
    }
  })

  it('verrät weder Titel noch Interpret', () => {
    const spoilers = all.filter((q) => {
      const text = words(`${q.question} | ${q.hint1} | ${q.hint2}`)
      const names = [q.title.replace(/\(.*?\)/g, ''), ...q.artist.split(/ feat\. | & /)]
      return names.some((name) => text.includes(words(name)))
    })
    expect(spoilers.map((q) => `${q.id}: ${q.title}`)).toEqual([])
  })

  it('wird von keinem Genre dominiert', () => {
    const counts = new Map<string, number>()
    for (const q of all) counts.set(q.genre, (counts.get(q.genre) ?? 0) + 1)
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(all.length * 0.25)
    for (const genre of ['Classic Rock', 'Reggae', 'Indie']) expect(counts.get(genre)).toBeGreaterThan(0)
  })
})
