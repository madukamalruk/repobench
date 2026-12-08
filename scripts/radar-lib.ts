/**
 * Radar: finds new, fast-moving repos worth a human review. Pure functions only, so they run under Vitest
 * and under `node scripts/radar.ts` without a build step. The site never imports this file.
 */

export type GitHubSearchItem = {
  full_name: string
  html_url: string
  description: string | null
  stargazers_count: number
  license: { spdx_id: string | null } | null
  created_at: string
  pushed_at: string
  topics?: string[]
  fork: boolean
  archived: boolean
}

export type Candidate = {
  id: string
  url: string
  description: string
  stars: number
  license: string | null
  createdAt: string
  pushedAt: string
  topics: string[]
  fork: boolean
  archived: boolean
}

export type Flag = 'thin-description' | 'no-license' | 'star-spike'

export type ScreenedCandidate = Omit<Candidate, 'fork' | 'archived'> & {
  status: 'unreviewed'
  flags: Flag[]
  starsPerDay: number
  discoveredDate?: string
}

export type ArchivedCandidate = Omit<ScreenedCandidate, 'discoveredDate'> & {
  discoveredDate: string
}

const day = 24 * 60 * 60 * 1000
const thinDescriptionLength = 40
const unknownLicenses = new Set(['NOASSERTION', 'NONE', 'OTHER'])

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

function daysBefore(now: Date, days: number) {
  return new Date(now.getTime() - days * day)
}

/** Lowercase owner/name form of a GitHub URL, so catalogue links and search results compare equal. */
export function repoKey(url: string) {
  try {
    const { hostname, pathname } = new URL(url)
    if (hostname !== 'github.com') return url.toLowerCase()
    return pathname.split('/').filter(Boolean).slice(0, 2).join('/').replace(/\.git$/, '').toLowerCase()
  } catch {
    return url.toLowerCase()
  }
}

export function buildQueries({ topics, now, createdWithinDays, pushedWithinDays, minStars }: {
  topics: string[]
  now: Date
  createdWithinDays: number
  pushedWithinDays: number
  minStars: number
}) {
  const created = isoDate(daysBefore(now, createdWithinDays))
  const pushed = isoDate(daysBefore(now, pushedWithinDays))
  return topics.map((topic) => `topic:${topic} created:>=${created} pushed:>=${pushed} stars:>=${minStars} fork:false archived:false`)
}

export function normalizeItem(item: GitHubSearchItem): Candidate {
  return {
    id: item.full_name.toLowerCase(),
    url: item.html_url,
    description: (item.description ?? '').trim(),
    stars: item.stargazers_count,
    license: item.license?.spdx_id ?? null,
    createdAt: item.created_at,
    pushedAt: item.pushed_at,
    topics: item.topics ?? [],
    fork: item.fork,
    archived: item.archived,
  }
}

export function screenCandidates(candidates: Candidate[], { knownUrls, now, staleDays, spikeStarsPerDay }: {
  knownUrls: string[]
  now: Date
  staleDays: number
  spikeStarsPerDay: number
}): ScreenedCandidate[] {
  const known = new Set(knownUrls.map(repoKey))
  const staleBefore = daysBefore(now, staleDays).getTime()
  const seen = new Set<string>()
  const kept: ScreenedCandidate[] = []

  for (const { fork, archived, ...candidate } of candidates) {
    const key = repoKey(candidate.url)
    if (seen.has(key)) continue
    seen.add(key)
    if (fork || archived || known.has(key)) continue
    if (Date.parse(candidate.pushedAt) < staleBefore) continue

    const ageDays = Math.max(1, (now.getTime() - Date.parse(candidate.createdAt)) / day)
    const starsPerDay = Math.round((candidate.stars / ageDays) * 10) / 10
    const flags: Flag[] = []
    if (candidate.description.length < thinDescriptionLength) flags.push('thin-description')
    if (!candidate.license || unknownLicenses.has(candidate.license)) flags.push('no-license')
    if (starsPerDay >= spikeStarsPerDay) flags.push('star-spike')
    kept.push({ ...candidate, status: 'unreviewed', flags, starsPerDay })
  }

  return kept.sort((a, b) => b.stars - a.stars)
}

/**
 * Merges newly screened candidates into the existing multi-day Radar archive without duplicates:
 * - Already-catalogued repos (`knownUrls`) are pruned.
 * - Previously discovered repos keep their original `discoveredDate` and refresh live stats.
 * - Brand-new repos up to `maxDailyNew` get today's `discoveredDate`.
 * - Entries older than `retentionDays` are pruned; output sorts newest date first, then stars desc.
 */
export function mergeRadarArchive(
  existing: ArchivedCandidate[],
  fresh: ScreenedCandidate[],
  {
    knownUrls,
    now,
    maxDailyNew,
    retentionDays,
    maxTotal,
  }: {
    knownUrls: string[]
    now: Date
    maxDailyNew: number
    retentionDays: number
    maxTotal: number
  },
): ArchivedCandidate[] {
  const today = isoDate(now)
  const cutoff = daysBefore(now, retentionDays).getTime()
  const known = new Set(knownUrls.map(repoKey))
  const byKey = new Map<string, ArchivedCandidate>()

  for (const entry of existing) {
    const key = repoKey(entry.url)
    if (known.has(key) || byKey.has(key)) continue
    const discoveredMs = Date.parse(`${entry.discoveredDate}T00:00:00Z`)
    if (Number.isFinite(discoveredMs) && discoveredMs < cutoff) continue
    byKey.set(key, entry)
  }

  let addedToday = 0
  for (const candidate of fresh) {
    const key = repoKey(candidate.url)
    if (known.has(key)) continue
    const prev = byKey.get(key)
    if (prev) {
      byKey.set(key, { ...candidate, discoveredDate: prev.discoveredDate })
    } else if (addedToday < maxDailyNew) {
      byKey.set(key, { ...candidate, discoveredDate: today })
      addedToday += 1
    }
  }

  return [...byKey.values()]
    .sort((a, b) => b.discoveredDate.localeCompare(a.discoveredDate) || b.stars - a.stars)
    .slice(0, maxTotal)
}
