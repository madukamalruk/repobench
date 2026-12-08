import { domainSchema, type Domain, type OverlapKind, type Platform, type RepoEntry, type TokenCost } from '../data/schema'

/** The three agent platforms the personal setup runs. */
export const stackPlatforms = ['antigravity', 'claude-code', 'codex'] as const satisfies readonly Platform[]
export type StackPlatform = (typeof stackPlatforms)[number]

export const stackPlatformShort: Record<StackPlatform, string> = {
  antigravity: 'AG',
  'claude-code': 'CC',
  codex: 'CX',
}

export function activeStack(repos: RepoEntry[]) {
  return repos.filter((repo) => repo.status === 'active')
}

export function platformCoverage(repos: RepoEntry[]) {
  const active = activeStack(repos)
  return stackPlatforms.map((platform) => ({
    platform,
    count: active.filter((repo) => repo.platforms.includes(platform)).length,
    total: active.length,
  }))
}

export function domainCoverage(repos: RepoEntry[]) {
  const active = activeStack(repos)
  return domainSchema.options.map((domain: Domain) => {
    const tools = active.filter((repo) => repo.domain === domain)
    const missing = Object.fromEntries(stackPlatforms.map((platform) => [
      platform, tools.filter((repo) => !repo.platforms.includes(platform)),
    ])) as Record<StackPlatform, RepoEntry[]>
    return {
      domain,
      tools,
      platforms: stackPlatforms.map((platform) => ({ platform, count: tools.length - missing[platform].length })),
      missing,
    }
  })
}

export type OverlapPair = {
  a: RepoEntry
  b: RepoEntry
  kind: OverlapKind
  note: { en: string; si: string }
}

/** Every recorded overlap link, as declared by the entry that owns the note. */
export function overlapPairs(repos: RepoEntry[]): OverlapPair[] {
  const byId = new Map(repos.map((repo) => [repo.id, repo]))
  return repos.flatMap((a) => (a.overlapsWith ?? []).map((link) => ({
    a,
    b: byId.get(link.id)!,
    kind: link.kind,
    note: { en: a.bilingual.en.overlap ?? '', si: a.bilingual.si.overlap ?? '' },
  })))
}

/** Overlaps seen from one entry, whichever side declared the link. */
export function overlapsFor(repos: RepoEntry[], id: string) {
  return overlapPairs(repos)
    .filter(({ a, b }) => a.id === id || b.id === id)
    .map(({ a, b, kind, note }) => ({ other: a.id === id ? b : a, kind, note }))
}

export function conditionalActive(repos: RepoEntry[]) {
  return activeStack(repos).filter((repo) => repo.verdict === 'conditional')
}

export function readyToAdopt(repos: RepoEntry[]) {
  return repos.filter((repo) => repo.verdict === 'install' && repo.status !== 'active' && repo.status !== 'archived')
}

export function tokenCostOf(entry: RepoEntry): TokenCost {
  if (entry.tokenCost) return entry.tokenCost
  if (entry.verdict === 'reference' || entry.entryType === 'tool') return 'zero'
  if (entry.verdict === 'skip') return 'heavy'
  return 'on-demand'
}

export function tokenBudgetSummary(repos: RepoEntry[]) {
  const active = activeStack(repos)
  let activeOnDemand = 0
  let activeZero = 0
  let activeAlwaysOn = 0

  for (const repo of active) {
    const cost = tokenCostOf(repo)
    if (cost === 'zero') activeZero += 1
    else if (cost === 'always-on') activeAlwaysOn += 1
    else if (cost === 'on-demand') activeOnDemand += 1
  }

  return {
    activeOnDemand,
    activeZero,
    activeAlwaysOn,
    skippedBloat: repos.filter((repo) => repo.verdict === 'skip').length,
  }
}
