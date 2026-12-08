/**
 * Pure helpers for the Dev Pulse Telegram Bot (selection, Gemini prompt/parse, Telegram HTML formatting).
 * Zero runtime dependencies so Vitest and `node scripts/devpulse-bot.ts` share the same tested code.
 */
import type { ArchivedCandidate } from './radar-lib.ts'

export type DevPulseSummary = {
  overview: string
  features: string[]
}

export type PostedRecord = {
  id: string
  postedAt: string
}

const compactNumber = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

export function pickNextDevPulseCandidates(
  candidates: ArchivedCandidate[],
  postedIds: ReadonlySet<string>,
  maxCount = 5,
): ArchivedCandidate[] {
  return candidates
    .filter((candidate) => {
      if (postedIds.has(candidate.id)) return false
      if (candidate.flags.includes('no-license') || candidate.flags.includes('thin-description')) return false
      return true
    })
    .sort((a, b) =>
      b.discoveredDate.localeCompare(a.discoveredDate)
      || b.starsPerDay - a.starsPerDay
      || b.stars - a.stars,
    )
    .slice(0, maxCount)
}

export function escapeTelegramHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function buildGeminiPrompt(candidate: ArchivedCandidate, readmeSnippet: string): string {
  const snippet = readmeSnippet.trim().slice(0, 3500)
  return [
    'You write concise, high-signal posts for "Dev Pulse", a Sri Lankan developer Telegram channel.',
    'STRICT LANGUAGE RULE: Write all Sinhala words in **Sinhala Unicode script (සිංහල අකුරු)** mixed with English technical terms — NEVER write Romanized Singlish (do NOT write Latin-script Sinhala like "ekak", "karanna", "kiyanne", "puluwan").',
    'Keep library names, CLI commands, protocols, and technical identifiers in English.',
    'Keep the Sinhala tone natural and conversational (like Sri Lankan developers talk — NOT stiff formal textbook Sinhala).',
    'Do NOT add hype or unverified claims; ground everything strictly in the metadata and README below.',
    '',
    'Example output style (follow this exact script and tone):',
    '{"overview": "Sculta කියන්නේ AI agents ලට headless Blender වලට alternative එකක් විදිහට භාවිතා කරන්න පුළුවන් lightweight pure-Rust 3D modeling engine එකක්. Binary size එක පොඩි වුණත් high-performance rendering සහ CAD workflows සපයනවා.", "features": ["Declarative language එකක් use කරලා primitives සහ operations clean විදිහට chain කරන්න පුළුවන්.", "Watertight pure-Rust kernel එක නිසා booleans සහ bevels වගේ operations ගොඩක් fast.", "CLI tool, WASM, සහ MCP server support එකත් එක්ක එන නිසා AI agents ලට ලේසියෙන් connect වෙන්න පුළුවන්."]}',
    '',
    'Return valid JSON matching this exact shape:',
    '{"overview": "1-2 clear sentences explaining what this repo actually does and who it helps.", "features": ["short feature bullet 1", "short feature bullet 2", "short feature bullet 3"]}',
    'Include 3 to 4 crisp feature bullets (no leading bullet symbols).',
    '',
    `Repository: ${candidate.id}`,
    `Stars: ${candidate.stars} (+${candidate.starsPerDay}/day)`,
    `License: ${candidate.license ?? 'Unknown'}`,
    `Topics: ${candidate.topics.join(', ') || 'none'}`,
    `Description: ${candidate.description || 'none'}`,
    '',
    snippet ? `README excerpt:\n${snippet}` : 'README excerpt: unavailable (summarize from description and topics only).',
  ].join('\n')
}

export function parseGeminiSummary(rawText: string, fallbackDescription: string): DevPulseSummary {
  const cleaned = rawText.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
  try {
    const parsed = JSON.parse(cleaned) as { overview?: unknown; features?: unknown }
    const overview = typeof parsed.overview === 'string' && parsed.overview.trim()
      ? parsed.overview.trim()
      : fallbackDescription
    const features = Array.isArray(parsed.features)
      ? parsed.features
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim().replace(/^[•\-*]\s*/, ''))
          .slice(0, 4)
      : []
    return { overview, features }
  } catch {
    return { overview: fallbackDescription, features: [] }
  }
}

function formatHashtags(topics: string[]): string {
  const tags = topics
    .slice(0, 5)
    .map((topic) => topic.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, ''))
    .filter(Boolean)
    .map((tag) => `#${tag}`)
  return tags.join(' ')
}

export function formatTelegramPost(candidate: ArchivedCandidate, summary: DevPulseSummary): string {
  const stars = compactNumber.format(candidate.stars)
  const license = escapeTelegramHtml(candidate.license ?? 'Unknown')
  const title = escapeTelegramHtml(candidate.id)
  const overview = escapeTelegramHtml(summary.overview)
  const featureLines = summary.features.map((feature) => `• ${escapeTelegramHtml(feature)}`)
  const hashtags = formatHashtags(candidate.topics)

  const lines = [
    `🚀 <b>${title}</b>`,
    `⭐ ${stars} (+${candidate.starsPerDay}/day) · ${license}`,
    '',
    overview,
  ]

  if (featureLines.length > 0) {
    lines.push('', '✨ <b>Key Features:</b>', ...featureLines)
  }

  if (hashtags) {
    lines.push('', escapeTelegramHtml(hashtags))
  }

  lines.push(
    '',
    `🔗 GitHub: ${escapeTelegramHtml(candidate.url)}`,
    '📊 Radar: https://www.madukamalruk.com.lk/repobench/?tab=radar',
  )

  return lines.join('\n').slice(0, 4096)
}
