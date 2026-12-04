import { expect, test } from 'vitest'
import { repos } from '../data'
import { compareMarkdown, compareRows } from '../lib/compare'
import { emptyFilters, filterRepos, readFilters, sortRepos, writeFilters } from '../lib/filters'
import { parsePaletteQuery, searchEntries } from '../lib/palette'

const byId = (id: string) => repos.find((repo) => repo.id === id)!

test('filters combine OR within a facet and AND across facets', () => {
  const both = filterRepos(repos, { ...emptyFilters, verdict: ['install', 'conditional'] })
  expect(both).toHaveLength(repos.filter((repo) => repo.verdict === 'install' || repo.verdict === 'conditional').length)

  const codexInstalls = filterRepos(repos, { ...emptyFilters, verdict: ['install'], platform: ['codex'] })
  expect(codexInstalls.every((repo) => repo.verdict === 'install' && repo.platforms.includes('codex'))).toBe(true)
  expect(codexInstalls.map((repo) => repo.id)).toContain('superpowers')

  const voice = filterRepos(repos, { ...emptyFilters, query: 'voice-cloning' }).map((repo) => repo.id)
  expect(voice).toContain('omnivoice')
  expect(voice).not.toContain('sherlock')
})

test('reads comma lists from the URL, drops unknown values and writes them back', () => {
  const params = new URLSearchParams('verdict=install,bogus,skip&platform=codex&cat=&q=mcp')
  const filters = readFilters(params)
  expect(filters).toEqual({ ...emptyFilters, query: 'mcp', verdict: ['install', 'skip'], platform: ['codex'] })
  expect(writeFilters(filters)).toEqual({ q: 'mcp', cat: '', platform: 'codex', type: '', verdict: 'install,skip', status: '' })
})

test('sorts by verdict, stars or name', () => {
  const sample = [byId('h4cker'), byId('superpowers'), byId('claude-bughunter'), byId('agent-reach')]
  expect(sortRepos(sample, 'verdict').map((repo) => repo.verdict)).toEqual(['install', 'conditional', 'reference', 'skip'])
  expect(sortRepos(sample, 'stars').map((repo) => repo.id)[0]).toBe('superpowers')
  expect(sortRepos(sample, 'name').map((repo) => repo.id)[0]).toBe('agent-reach')
})

test('parses palette tokens and keeps free text', () => {
  expect(parsePaletteQuery('verdict:install on:cx  kicad')).toEqual({
    text: 'kicad',
    filters: { ...emptyFilters, query: 'kicad', verdict: ['install'], platform: ['codex'] },
    tokens: ['verdict:install', 'platform:codex'],
  })
  expect(parsePaletteQuery('cat:security-osint status:active type:skill').filters).toMatchObject({
    cat: ['security-osint'], status: ['active'], type: ['skill'],
  })
  expect(parsePaletteQuery('verdict:nope').text).toBe('verdict:nope')
})

test('ranks name matches first and applies token filters', () => {
  const results = searchEntries(repos, parsePaletteQuery('security'))
  expect(results[0].id).toBe('security-audit-skill')

  const installs = searchEntries(repos, parsePaletteQuery('verdict:install'))
  expect(installs.length).toBeGreaterThan(0)
  expect(installs.every((repo) => repo.verdict === 'install')).toBe(true)
})

test('compare rows flag differences and export Markdown', () => {
  const a = byId('security-audit-skill')
  const b = byId('claude-bughunter')
  const rows = compareRows(repos, a, b, 'en')
  const row = (key: string) => rows.find((r) => r.key === key)!

  expect(row('verdict')).toMatchObject({ a: 'Install', b: 'Skip', differs: true })
  expect(row('license')).toMatchObject({ a: 'MIT', b: 'MIT', differs: false })
  expect(row('overlap').b).toMatch(/security review/)

  const markdown = compareMarkdown(rows, a, b)
  expect(markdown.split('\n').slice(0, 3)).toEqual([
    '| | Security Audit Skill | Claude BugHunter |',
    '| --- | --- | --- |',
    expect.stringMatching(/^\| \*\*Verdict\*\* \| Install \| Skip \|$/),
  ])
  expect(markdown).not.toMatch(/\n\| [^|]*\|[^|]*\n[^|]/)
})

test('Markdown export escapes pipes and collapses newlines', () => {
  const a = { ...byId('agent-reach'), name: 'A | B' }
  const rows = compareRows(repos, a, byId('context7'), 'en')
  expect(compareMarkdown(rows, a, byId('context7'))).toContain('A \\| B')
})
