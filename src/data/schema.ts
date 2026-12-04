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

export const repoEntrySchema = z.strictObject({
  id: text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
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
  tags: textList,
  addedAt: z.iso.date(),
  bilingual: z.strictObject({
    en: localizedEntrySchema,
    si: localizedEntrySchema,
  }),
  install: z.array(installBlockSchema),
})

export type Category = z.infer<typeof categorySchema>
export type Platform = z.infer<typeof platformSchema>
export type EntryType = z.infer<typeof entryTypeSchema>
export type Verdict = z.infer<typeof verdictSchema>
export type Status = z.infer<typeof statusSchema>
export type RepoEntry = z.infer<typeof repoEntrySchema>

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
