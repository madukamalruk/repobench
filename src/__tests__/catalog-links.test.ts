import { expect, test } from 'vitest'
import { repos } from '../data'
import { repoEntrySchema, validateCatalogLinks, type RepoEntry } from '../data/schema'

const base = repos.find((repo) => repo.id === 'agent-reach')!

function entry(overrides: Partial<RepoEntry>): RepoEntry {
  return { ...structuredClone(base), ...overrides }
}

test('every active entry is placed in a setup domain', () => {
  const active = repos.filter((repo) => repo.status === 'active')
  expect(active.length).toBeGreaterThan(0)
  for (const repo of active) expect(repo.domain, repo.id).toBeDefined()
})

test('rejects an active entry without a domain', () => {
  const result = repoEntrySchema.safeParse(entry({ status: 'active', domain: undefined }))
  expect(result.success).toBe(false)
})

test('requires bilingual overlap text when an entry links overlaps', () => {
  const linked = entry({ overlapsWith: [{ id: 'context7', kind: 'partial' }] })
  expect(repoEntrySchema.safeParse(linked).success).toBe(false)

  linked.bilingual.en.overlap = 'Shares the docs lookup role.'
  linked.bilingual.si.overlap = 'Docs lookup එකම කරන නිසා overlap වෙනවා.'
  expect(repoEntrySchema.safeParse(linked).success).toBe(true)
})

test('rejects a self-referencing overlap link', () => {
  const self = entry({ overlapsWith: [{ id: base.id, kind: 'duplicate' }] })
  self.bilingual.en.overlap = 'x'
  self.bilingual.si.overlap = 'ස'
  expect(repoEntrySchema.safeParse(self).success).toBe(false)
})

test('catalog links point at entries that exist and ids are unique', () => {
  expect(() => validateCatalogLinks(repos)).not.toThrow()
  expect(() => validateCatalogLinks([...repos, base])).toThrow(/Duplicate id "agent-reach"/)

  const dangling = entry({ id: 'dangling-test', overlapsWith: [{ id: 'does-not-exist', kind: 'overlap' }] })
  expect(() => validateCatalogLinks([...repos, dangling])).toThrow(/unknown entry "does-not-exist"/)
})
