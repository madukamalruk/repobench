import { expect, test } from 'vitest'
import { repos } from '../data'
import { activeStack, domainCoverage, overlapPairs, overlapsFor, platformCoverage, readyToAdopt, stackPlatforms, tokenBudgetSummary, tokenCostOf } from '../lib/setup'

test('active stack lists every active entry', () => {
  const active = activeStack(repos)
  expect(active.map((repo) => repo.id)).toEqual(repos.filter((repo) => repo.status === 'active').map((repo) => repo.id))
  expect(active).toHaveLength(19)
})

test('platform coverage counts active tools per agent platform', () => {
  expect(stackPlatforms).toEqual(['antigravity', 'claude-code', 'codex'])
  expect(platformCoverage(repos)).toEqual([
    { platform: 'antigravity', count: 18, total: 19 },
    { platform: 'claude-code', count: 18, total: 19 },
    { platform: 'codex', count: 11, total: 19 },
  ])
})

test('domain coverage exposes per-platform gaps', () => {
  const coverage = domainCoverage(repos)
  expect(coverage.map((row) => row.domain)).toEqual([
    'agent-workflows', 'ui-design', 'security', 'hardware-ee', 'research', 'platform-media',
  ])
  const hardware = coverage.find((row) => row.domain === 'hardware-ee')!
  expect(hardware.tools).toHaveLength(6)
  expect(hardware.platforms.map(({ count }) => count)).toEqual([5, 5, 0])
  expect(hardware.missing.codex).toHaveLength(6)

  const media = coverage.find((row) => row.domain === 'platform-media')!
  expect(media.missing.codex.map((repo) => repo.id).sort()).toEqual(['blender-mcp', 'supabase-plugin'])
})

test('overlap pairs are symmetric and carry the linking note', () => {
  const pairs = overlapPairs(repos)
  expect(pairs.map(({ a, b, kind }) => `${a.id}/${b.id}:${kind}`).sort()).toEqual([
    'claude-bughunter/security-audit-skill:overlap',
    'mattpocock-skills/superpowers:partial',
    'modern-web-guidance-src/modern-web-guidance:duplicate',
  ])

  const forAudit = overlapsFor(repos, 'security-audit-skill')
  expect(forAudit).toHaveLength(1)
  expect(forAudit[0].other.id).toBe('claude-bughunter')
  expect(forAudit[0].note.en).toMatch(/security review/)
  expect(overlapsFor(repos, 'claude-bughunter')[0].other.id).toBe('security-audit-skill')
  expect(overlapsFor(repos, 'context7')).toEqual([])
})

test('ready to adopt lists install verdicts that are not active yet', () => {
  expect(readyToAdopt(repos).map((repo) => repo.id)).toEqual(['obsidian-skills'])
})

test('tokenCostOf and tokenBudgetSummary classify catalog cost and bloat', () => {
  const byId = new Map(repos.map((repo) => [repo.id, repo]))
  expect(tokenCostOf(byId.get('superpowers')!)).toBe('on-demand')
  expect(tokenCostOf(byId.get('stlink')!)).toBe('zero')
  expect(tokenCostOf(byId.get('ardupilot')!)).toBe('zero')
  expect(tokenCostOf(byId.get('claude-bughunter')!)).toBe('heavy')

  const customAlwaysOn = { ...byId.get('context7')!, tokenCost: 'always-on' as const }
  expect(tokenCostOf(customAlwaysOn)).toBe('always-on')

  const budget = tokenBudgetSummary(repos)
  expect(budget.activeOnDemand + budget.activeZero + budget.activeAlwaysOn).toBe(activeStack(repos).length)
  expect(budget.skippedBloat).toBe(repos.filter((repo) => repo.verdict === 'skip').length)
})
