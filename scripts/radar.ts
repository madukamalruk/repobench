/**
 * Weekly Radar run: `node scripts/radar.ts [output-file]` (Node 22.18 or newer runs TypeScript directly).
 *
 * Searches GitHub for young, recently pushed repos on agent-tooling topics, drops anything already in the
 * catalogue, and writes `trending-candidates.json` for a human to review. It never edits the catalogue,
 * commits or opens pull requests. GITHUB_TOKEN is optional and only raises the API rate limit.
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { buildQueries, mergeRadarArchive, normalizeItem, screenCandidates, type ArchivedCandidate, type Candidate, type GitHubSearchItem } from './radar-lib.ts'

const settings = {
  topics: ['mcp', 'mcp-server', 'claude-code', 'claude-skills', 'agent-skills', 'codex', 'ai-agents'],
  createdWithinDays: 90,
  pushedWithinDays: 21,
  minStars: 100,
  staleDays: 30,
  spikeStarsPerDay: 150,
  perQuery: 50,
  maxCandidates: 40,
  retentionDays: 30,
  maxTotal: 400,
}

const root = new URL('../', import.meta.url)
const output = process.argv[2] ?? 'radar-out/trending-candidates.json'

async function readExistingArchive(targetPath: string, fallbackDate: string): Promise<ArchivedCandidate[]> {
  try {
    const raw = JSON.parse(await readFile(targetPath, 'utf8')) as {
      generatedAt?: string
      candidates?: Array<Omit<ArchivedCandidate, 'discoveredDate'> & { discoveredDate?: string }>
    }
    const defaultDate = (raw.generatedAt ?? fallbackDate).slice(0, 10)
    return (raw.candidates ?? []).map((entry) => ({
      ...entry,
      discoveredDate: entry.discoveredDate ?? defaultDate,
    }))
  } catch {
    return []
  }
}

async function catalogueUrls() {
  const directory = new URL('src/data/repos/', root)
  const files = (await readdir(directory)).filter((file) => file.endsWith('.json'))
  const entries = await Promise.all(files.map(async (file) => JSON.parse(await readFile(new URL(file, directory), 'utf8')) as { repoUrl: string; sourceDiscovered?: string }))
  return entries.flatMap((entry) => [entry.repoUrl, entry.sourceDiscovered].filter((url): url is string => Boolean(url)))
}

async function search(query: string): Promise<GitHubSearchItem[]> {
  const url = new URL('https://api.github.com/search/repositories')
  url.searchParams.set('q', query)
  url.searchParams.set('sort', 'stars')
  url.searchParams.set('order', 'desc')
  url.searchParams.set('per_page', String(settings.perQuery))
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'repobench-radar' }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  const response = await fetch(url, { headers })
  if (!response.ok) throw new Error(`GitHub search failed (${response.status}) for: ${query}`)
  const body = await response.json() as { items: GitHubSearchItem[] }
  return body.items
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function main() {
  const now = new Date()
  const queries = buildQueries({ ...settings, now })
  const found: Candidate[] = []
  for (const [index, query] of queries.entries()) {
    if (index > 0) await pause(process.env.GITHUB_TOKEN ? 2_500 : 7_000)
    found.push(...(await search(query)).map(normalizeItem))
  }
  const knownUrls = await catalogueUrls()
  const fresh = screenCandidates(found, { knownUrls, now, staleDays: settings.staleDays, spikeStarsPerDay: settings.spikeStarsPerDay })
  const target = resolve(process.cwd(), output)
  const existing = await readExistingArchive(target, now.toISOString())
  const candidates = mergeRadarArchive(existing, fresh, {
    knownUrls,
    now,
    maxDailyNew: settings.maxCandidates,
    retentionDays: settings.retentionDays,
    maxTotal: settings.maxTotal,
  })
  const report = { generatedAt: now.toISOString(), settings, queries, count: candidates.length, candidates }
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, `${JSON.stringify(report, null, 2)}\n`)
  console.log(`Radar archive has ${candidates.length} unique unreviewed candidates in ${output}`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
