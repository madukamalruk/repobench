import { expect, test } from 'vitest'
import {
  buildGeminiPrompt,
  escapeTelegramHtml,
  formatTelegramPost,
  parseGeminiSummary,
  pickNextDevPulseCandidates,
} from '../../scripts/devpulse-lib'
import type { ArchivedCandidate } from '../../scripts/radar-lib'

function candidate(overrides: Partial<ArchivedCandidate> = {}): ArchivedCandidate {
  return {
    id: 'acme/clean-mcp',
    url: 'https://github.com/acme/clean-mcp',
    description: 'Clean MCP server for structured developer automation workflows.',
    stars: 1420,
    license: 'MIT',
    createdAt: '2026-11-01T00:00:00Z',
    pushedAt: '2026-12-08T00:00:00Z',
    topics: ['mcp', 'claude-code', 'ai-agents'],
    status: 'unreviewed',
    flags: [],
    starsPerDay: 45.2,
    discoveredDate: '2026-12-08',
    ...overrides,
  }
}

test('pickNextDevPulseCandidates filters posted/noisy repos and ranks newest & fastest first', () => {
  const list: ArchivedCandidate[] = [
    candidate({ id: 'acme/already-posted', discoveredDate: '2026-12-09', starsPerDay: 120 }),
    candidate({ id: 'acme/no-license', flags: ['no-license'], discoveredDate: '2026-12-09' }),
    candidate({ id: 'acme/thin', flags: ['thin-description'], discoveredDate: '2026-12-09' }),
    candidate({ id: 'acme/older-fast', discoveredDate: '2026-12-08', starsPerDay: 90 }),
    candidate({ id: 'acme/today-slower', discoveredDate: '2026-12-09', starsPerDay: 20 }),
    candidate({ id: 'acme/today-faster', discoveredDate: '2026-12-09', starsPerDay: 65, flags: ['star-spike'] }),
  ]

  const picked = pickNextDevPulseCandidates(list, new Set(['acme/already-posted']), 5)
  expect(picked.map((c) => c.id)).toEqual([
    'acme/today-faster',
    'acme/today-slower',
    'acme/older-fast',
  ])
})

test('parseGeminiSummary handles fenced JSON and falls back cleanly on bad text', () => {
  const parsed = parseGeminiSummary(
    '```json\n{"overview": "Meka agent CLI ekak.", "features": ["• Fast search", "Zero config"]}\n```',
    'Fallback',
  )
  expect(parsed).toEqual({
    overview: 'Meka agent CLI ekak.',
    features: ['Fast search', 'Zero config'],
  })

  expect(parseGeminiSummary('not json', 'Fallback')).toEqual({
    overview: 'Fallback',
    features: [],
  })
})

test('formatTelegramPost escapes HTML and formats Sinhala+EN card cleanly', () => {
  const item = candidate({ id: 'acme/x<y>&z' })
  const text = formatTelegramPost(item, {
    overview: 'Agents සඳහා <fast> & clean MCP server එකක්.',
    features: ['Zero config setup', 'Supports Claude Code & Codex'],
  })

  expect(escapeTelegramHtml('a<b>c&d')).toBe('a&lt;b&gt;c&amp;d')
  expect(text).toContain('<b>acme/x&lt;y&gt;&amp;z</b>')
  expect(text).toContain('Agents සඳහා &lt;fast&gt; &amp; clean MCP server එකක්.')
  expect(text).toContain('#mcp #claude_code #ai_agents')
  expect(text).toContain('https://www.madukamalruk.com.lk/repobench/?tab=radar')
  const prompt = buildGeminiPrompt(item, 'README content')
  expect(prompt).toContain('Dev Pulse')
  expect(prompt).toContain('Sinhala Unicode script')
})
