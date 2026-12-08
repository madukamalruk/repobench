import { z } from 'zod'

export const categorySchema = z.enum([
  'agent-workflows',
  'web-research',
  'developer-tooling',
  'data-engineering',
  'security-osint',
  'model-training',
  'local-inference',
  'audio-speech',
  'image-video',
  'productivity',
])

export const platformSchema = z.enum([
  'antigravity',
  'claude-code',
  'codex',
  'cursor',
  'windsurf',
  'cli',
  'web-library',
])

export const entryTypeSchema = z.enum(['skill', 'repo', 'mcp', 'character', 'tool'])
export const verdictSchema = z.enum(['install', 'conditional', 'skip', 'reference'])
export const statusSchema = z.enum(['active', 'tried', 'saved', 'archived'])
export const domainSchema = z.enum([
  'agent-workflows',
  'ui-design',
  'security',
  'hardware-ee',
  'research',
  'platform-media',
])
export const overlapKindSchema = z.enum(['duplicate', 'overlap', 'partial'])
export const tokenCostSchema = z.enum(['zero', 'on-demand', 'always-on', 'heavy'])

const text = z.string().trim().min(1)
const textList = z.array(text).min(1)

const localizedEntrySchema = z.strictObject({
  tagline: text,
  overview: text,
  verdictReason: text,
  overlap: text.optional(),
  capabilities: textList,
  bestFor: textList,
  watchOutFor: textList,
})

const installBlockSchema = z.strictObject({
  platform: platformSchema,
  commands: textList,
  notes: z.strictObject({ en: text, si: text }),
})

const entryId = text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

const overlapLinkSchema = z.strictObject({
  id: entryId,
  kind: overlapKindSchema,
})

export const repoEntrySchema = z.strictObject({
  id: entryId,
  name: text,
  repoUrl: z.httpUrl(),
  sourceDiscovered: z.httpUrl(),
  stars: z.int().nonnegative(),
  license: text,
  version: text,
  entryType: entryTypeSchema,
  category: categorySchema,
  platforms: z.array(platformSchema).min(1),
  verdict: verdictSchema,
  status: statusSchema,
  domain: domainSchema.optional(),
  overlapsWith: z.array(overlapLinkSchema).min(1).optional(),
  tokenCost: tokenCostSchema.optional(),
  tags: textList,
  addedAt: z.iso.date(),
  bilingual: z.strictObject({
    en: localizedEntrySchema,
    si: localizedEntrySchema,
  }),
  install: z.array(installBlockSchema),
}).superRefine((entry, ctx) => {
  if (entry.status === 'active' && !entry.domain) {
    ctx.addIssue({ code: 'custom', path: ['domain'], message: 'Active entries need a setup domain.' })
  }
  if (!entry.overlapsWith) return
  if (!entry.bilingual.en.overlap || !entry.bilingual.si.overlap) {
    ctx.addIssue({ code: 'custom', path: ['bilingual'], message: 'Linked overlaps need en.overlap and si.overlap text.' })
  }
  if (entry.overlapsWith.some((link) => link.id === entry.id)) {
    ctx.addIssue({ code: 'custom', path: ['overlapsWith'], message: 'An entry cannot overlap itself.' })
  }
})

export type Category = z.infer<typeof categorySchema>
export type Platform = z.infer<typeof platformSchema>
export type EntryType = z.infer<typeof entryTypeSchema>
export type Verdict = z.infer<typeof verdictSchema>
export type Status = z.infer<typeof statusSchema>
export type Domain = z.infer<typeof domainSchema>
export type OverlapKind = z.infer<typeof overlapKindSchema>
export type TokenCost = z.infer<typeof tokenCostSchema>
export type RepoEntry = z.infer<typeof repoEntrySchema>

/** Cross-entry checks that a single-entry schema cannot express. */
export function validateCatalogLinks(entries: RepoEntry[]) {
  const ids = new Set<string>()
  for (const { id } of entries) {
    if (ids.has(id)) throw new Error(`Duplicate id "${id}" in the catalog.`)
    ids.add(id)
  }
  for (const entry of entries) {
    for (const link of entry.overlapsWith ?? []) {
      if (!ids.has(link.id)) throw new Error(`Entry "${entry.id}" links an unknown entry "${link.id}".`)
    }
  }
}

export function parseRepoEntry(path: string, data: unknown): RepoEntry {
  const result = repoEntrySchema.safeParse(data)
  if (!result.success) {
    throw new Error(`Invalid catalog entry ${path}\n${z.prettifyError(result.error)}`)
  }

  const fileName = path.split('/').at(-1)
  if (fileName !== `${result.data.id}.json`) {
    throw new Error(`Invalid catalog entry ${path}\nFilename must match id "${result.data.id}".`)
  }

  return result.data
}
