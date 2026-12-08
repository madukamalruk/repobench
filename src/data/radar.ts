import { z } from 'zod'
import rawFeed from './radar-candidates.json'

const flagSchema = z.enum(['thin-description', 'no-license', 'star-spike'])

const candidateSchema = z.strictObject({
  id: z.string().trim().min(1),
  url: z.httpUrl(),
  description: z.string(),
  stars: z.int().nonnegative(),
  license: z.string().nullable(),
  createdAt: z.string(),
  pushedAt: z.string(),
  topics: z.array(z.string()),
  status: z.literal('unreviewed'),
  flags: z.array(flagSchema),
  starsPerDay: z.number().nonnegative(),
  discoveredDate: z.iso.date(),
})

export const radarFeedSchema = z.strictObject({
  generatedAt: z.string(),
  settings: z.strictObject({
    topics: z.array(z.string()),
    createdWithinDays: z.number(),
    pushedWithinDays: z.number(),
    minStars: z.number(),
    staleDays: z.number(),
    spikeStarsPerDay: z.number(),
    perQuery: z.number(),
    maxCandidates: z.number().optional(),
    retentionDays: z.number().optional(),
    maxTotal: z.number().optional(),
  }),
  queries: z.array(z.string()),
  count: z.int().nonnegative(),
  candidates: z.array(candidateSchema),
})

export type RadarFlag = z.infer<typeof flagSchema>
export type RadarCandidate = z.infer<typeof candidateSchema>
export type RadarFeed = z.infer<typeof radarFeedSchema>

export const radarFeed: RadarFeed = radarFeedSchema.parse(rawFeed)
