/**
 * Dev Pulse Telegram Bot runner: `node scripts/devpulse-bot.ts [--dry-run]`
 *
 * Reads `src/data/radar-candidates.json` and `src/data/devpulse-posted.json`,
 * picks up to MAX_POSTS clean unposted repos, generates a natural Sinhala + English
 * overview & feature list via Gemini 2.5 Flash, posts to Telegram, and records sent IDs.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import {
  buildGeminiPrompt,
  formatTelegramPost,
  parseGeminiSummary,
  pickNextDevPulseCandidates,
  type DevPulseSummary,
  type PostedRecord,
} from './devpulse-lib.ts'
import type { ArchivedCandidate } from './radar-lib.ts'

const root = process.cwd()
const radarPath = resolve(root, 'src/data/radar-candidates.json')
const postedPath = resolve(root, 'src/data/devpulse-posted.json')
const dryRun = process.argv.includes('--dry-run') || process.env.DEVPULSE_DRY_RUN === '1'
const maxPosts = Math.max(1, Number.parseInt(process.env.DEVPULSE_MAX_POSTS ?? '5', 10) || 5)
const geminiModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

async function readPosted(): Promise<{ posted: PostedRecord[] }> {
  try {
    const raw = JSON.parse(await readFile(postedPath, 'utf8')) as { posted?: PostedRecord[] }
    return { posted: Array.isArray(raw.posted) ? raw.posted : [] }
  } catch {
    return { posted: [] }
  }
}

async function fetchReadmeSnippet(repoId: string): Promise<string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.raw+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'repobench-devpulse-bot',
  }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

  try {
    const res = await fetch(`https://api.github.com/repos/${repoId}/readme`, { headers })
    if (!res.ok) return ''
    return (await res.text()).slice(0, 3500)
  } catch {
    return ''
  }
}

async function summarizeWithGemini(candidate: ArchivedCandidate, readme: string, apiKey: string): Promise<DevPulseSummary> {
  const prompt = buildGeminiPrompt(candidate, readme)
  const delaysMs = [3_000, 8_000, 15_000]

  for (let attempt = 0; attempt <= delaysMs.length; attempt += 1) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      }),
    })

    if (response.ok) {
      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
      }
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
      return parseGeminiSummary(rawText, candidate.description || 'Trending GitHub repository.')
    }

    const errText = await response.text()
    const retryable = response.status === 429 || response.status >= 500
    if (retryable && attempt < delaysMs.length) {
      console.warn(`Gemini temporary ${response.status} for ${candidate.id}; retrying in ${delaysMs[attempt] / 1000}s...`)
      await pause(delaysMs[attempt])
      continue
    }
    throw new Error(`Gemini API failed (${response.status}): ${errText.slice(0, 200)}`)
  }

  throw new Error('Gemini API failed after retries.')
}

async function sendTelegramMessage(text: string, botToken: string, chatId: string): Promise<void> {
  const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  })

  const payload = (await response.json()) as { ok?: boolean; description?: string }
  if (!response.ok || !payload.ok) {
    throw new Error(`Telegram API failed (${response.status}): ${payload.description ?? 'Unknown error'}`)
  }
}

async function main() {
  const geminiKey = process.env.GEMINI_API_KEY ?? ''
  const botToken = process.env.TELEGRAM_BOT_TOKEN ?? ''
  const chatId = process.env.TELEGRAM_CHAT_ID ?? ''

  if (!dryRun && (!geminiKey || !botToken || !chatId)) {
    throw new Error('Missing required env vars: GEMINI_API_KEY, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID')
  }

  const radarRaw = JSON.parse(await readFile(radarPath, 'utf8')) as { candidates?: ArchivedCandidate[] }
  const state = await readPosted()
  const postedIds = new Set(state.posted.map((entry) => entry.id))

  const queue = pickNextDevPulseCandidates(radarRaw.candidates ?? [], postedIds, maxPosts)
  if (queue.length === 0) {
    console.log('Dev Pulse: no new clean candidates to post.')
    return
  }

  console.log(`Dev Pulse: processing ${queue.length} candidate(s)${dryRun ? ' [DRY RUN]' : ''}...`)

  for (const [index, candidate] of queue.entries()) {
    if (index > 0) await pause(2000)

    const readme = await fetchReadmeSnippet(candidate.id)
    const summary: DevPulseSummary = geminiKey
      ? await summarizeWithGemini(candidate, readme, geminiKey)
      : { overview: candidate.description || 'Trending GitHub repository.', features: [] }

    const message = formatTelegramPost(candidate, summary)

    if (dryRun) {
      console.log(`\n--- DRY RUN POST (${candidate.id}) ---\n${message}\n`)
      continue
    }

    await sendTelegramMessage(message, botToken, chatId)
    state.posted.push({ id: candidate.id, postedAt: new Date().toISOString() })
    await writeFile(postedPath, `${JSON.stringify(state, null, 2)}\n`)
    console.log(`Dev Pulse posted: ${candidate.id}`)
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
