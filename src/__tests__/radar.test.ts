import { expect, test } from 'vitest'
import { buildQueries, normalizeItem, screenCandidates, type GitHubSearchItem } from '../../scripts/radar-lib'
import { radarFeed, radarFeedSchema } from '../data/radar'

const now = new Date('2026-12-04T00:00:00Z')

function item(overrides: Partial<GitHubSearchItem> = {}): GitHubSearchItem {
  return {
    full_name: 'acme/fresh-mcp',
    html_url: 'https://github.com/acme/fresh-mcp',
    description: 'An MCP server that exposes a well documented set of tools for agents.',
    stargazers_count: 900,
    license: { spdx_id: 'MIT' },
    created_at: '2026-11-01T00:00:00Z',
    pushed_at: '2026-12-01T00:00:00Z',
    topics: ['mcp'],
    fork: false,
    archived: false,
    ...overrides,
  }
}

test('builds one search query per topic with date, star, fork and archive filters', () => {
  const queries = buildQueries({ topics: ['mcp', 'claude-code'], now, createdWithinDays: 60, pushedWithinDays: 14, minStars: 50 })
  expect(queries).toEqual([
    'topic:mcp created:>=2026-10-05 pushed:>=2026-11-20 stars:>=50 fork:false archived:false',
    'topic:claude-code created:>=2026-10-05 pushed:>=2026-11-20 stars:>=50 fork:false archived:false',
  ])
})

test('normalizes a search item into a candidate without the API noise', () => {
  expect(normalizeItem(item({ license: null, topics: undefined }))).toEqual({
    id: 'acme/fresh-mcp',
    url: 'https://github.com/acme/fresh-mcp',
    description: 'An MCP server that exposes a well documented set of tools for agents.',
    stars: 900,
    license: null,
    createdAt: '2026-11-01T00:00:00Z',
    pushedAt: '2026-12-01T00:00:00Z',
    topics: [],
    fork: false,
    archived: false,
  })
})

test('drops forks, archived, stale, catalogued and duplicate repos, and flags the rest', () => {
  const candidates = [
    item(),
    item(), // duplicate from a second topic query
    item({ full_name: 'acme/fork', html_url: 'https://github.com/acme/fork', fork: true }),
    item({ full_name: 'acme/old', html_url: 'https://github.com/acme/old', archived: true }),
    item({ full_name: 'acme/stale', html_url: 'https://github.com/acme/stale', pushed_at: '2026-06-01T00:00:00Z' }),
    item({ full_name: 'Upstash/Context7', html_url: 'https://github.com/Upstash/Context7' }),
    item({ full_name: 'acme/thin', html_url: 'https://github.com/acme/thin', description: 'mcp', license: { spdx_id: 'NOASSERTION' }, stargazers_count: 120 }),
    item({ full_name: 'acme/spike', html_url: 'https://github.com/acme/spike', created_at: '2026-11-30T00:00:00Z', stargazers_count: 4000 }),
  ].map(normalizeItem)

  const result = screenCandidates(candidates, {
    knownUrls: ['https://github.com/upstash/context7'],
    now,
    staleDays: 90,
    spikeStarsPerDay: 200,
  })

  expect(result.map((candidate) => candidate.id)).toEqual(['acme/spike', 'acme/fresh-mcp', 'acme/thin'])
  expect(result.every((candidate) => candidate.status === 'unreviewed')).toBe(true)
  expect(result.find((candidate) => candidate.id === 'acme/thin')?.flags).toEqual(['thin-description', 'no-license'])
  expect(result.find((candidate) => candidate.id === 'acme/spike')?.flags).toEqual(['star-spike'])
  expect(result.find((candidate) => candidate.id === 'acme/fresh-mcp')?.flags).toEqual([])
})

test('bundled radar feed satisfies the schema and count matches candidates', () => {
  const parsed = radarFeedSchema.parse(radarFeed)
  expect(parsed.count).toBe(parsed.candidates.length)
  expect(parsed.candidates.every((candidate) => candidate.status === 'unreviewed')).toBe(true)
})
