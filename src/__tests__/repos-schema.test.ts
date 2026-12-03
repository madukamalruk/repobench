import { describe, expect, test } from 'vitest'
import { repos } from '../data'
import { repoEntrySchema } from '../data/schema'

const entries = Object.entries(
  import.meta.glob('../data/repos/*.json', { eager: true, import: 'default' }),
)

test('loads every catalog JSON file', () => {
  expect(entries.length).toBeGreaterThan(0)
  expect(repos).toHaveLength(entries.length)
})

describe.each(entries)('%s', (path, data) => {
  test('matches the strict entry schema and includes both languages', () => {
    const entry = repoEntrySchema.parse(data)

    expect(path.endsWith(`/${entry.id}.json`)).toBe(true)
    for (const value of Object.values(entry.bilingual.en).flat()) {
      expect(value.trim()).not.toBe('')
    }
    for (const value of Object.values(entry.bilingual.si).flat()) {
      expect(value).toMatch(/\p{Script=Sinhala}/u)
    }
  })
})
