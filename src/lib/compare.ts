import type { RepoEntry } from '../data/schema'
import { categories, entryTypes, platforms, statuses, verdicts } from '../data/taxonomy'
import { strings, type Language } from '../strings'
import { overlapsFor, tokenCostOf } from './setup'

export type CompareRow = {
  key: string
  label: string
  a: string
  b: string
  differs: boolean
}

const numberFormat = new Intl.NumberFormat('en')

function overlapText(repos: RepoEntry[], repo: RepoEntry, language: Language) {
  const links = overlapsFor(repos, repo.id)
  if (links.length === 0) return strings[language].noOverlap
  return links.map(({ other, kind, note }) => `${strings[language].overlapKinds[kind]}: ${other.id}. ${note[language]}`).join(' ')
}

export function compareRows(repos: RepoEntry[], a: RepoEntry, b: RepoEntry, language: Language): CompareRow[] {
  const labels = strings[language]
  const fields: [string, string, (repo: RepoEntry) => string][] = [
    ['verdict', labels.verdict, (repo) => verdicts[repo.verdict][language]],
    ['stars', labels.stars, (repo) => numberFormat.format(repo.stars)],
    ['license', labels.license, (repo) => repo.license],
    ['type', labels.entryType, (repo) => entryTypes[repo.entryType][language]],
    ['category', labels.category, (repo) => categories[repo.category][language]],
    ['platforms', labels.platform, (repo) => repo.platforms.map((p) => platforms[p][language]).join(', ')],
    ['status', labels.status, (repo) => statuses[repo.status][language]],
    ['tokenCost', labels.tokenCostLabel, (repo) => labels.tokenCosts[tokenCostOf(repo)]],
    ['tagline', labels.colActual, (repo) => repo.bilingual[language].tagline],
    ['verdictReason', labels.why, (repo) => repo.bilingual[language].verdictReason],
    ['overview', labels.overview, (repo) => repo.bilingual[language].overview],
    ['overlap', labels.setupOverlap, (repo) => overlapText(repos, repo, language)],
  ]
  return fields.map(([key, label, read]) => {
    const left = read(a)
    const right = read(b)
    return { key, label, a: left, b: right, differs: left !== right }
  })
}

function cell(text: string) {
  return text.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ')
}

export function compareMarkdown(rows: CompareRow[], a: RepoEntry, b: RepoEntry) {
  return [
    `| | ${cell(a.name)} | ${cell(b.name)} |`,
    '| --- | --- | --- |',
    ...rows.map((row) => `| **${cell(row.label)}** | ${cell(row.a)} | ${cell(row.b)} |`),
  ].join('\n')
}
