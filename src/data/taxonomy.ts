import type { Category, Domain, EntryType, Platform, Status, Verdict } from './schema'

/** Labels only. Colour lives in tokens.css, never here. */
type TaxonomyItem = {
  en: string
  si: string
}

export const categories = {
  'agent-workflows': { en: 'Agent workflows', si: 'Agent වැඩ ප්‍රවාහ' },
  'web-research': { en: 'Web & research', si: 'Web සහ පර්යේෂණ' },
  'developer-tooling': { en: 'Developer tools', si: 'Developer මෙවලම්' },
  'data-engineering': { en: 'Data engineering', si: 'දත්ත ඉංජිනේරුකරණය' },
  'security-osint': { en: 'Security & OSINT', si: 'ආරක්ෂාව සහ OSINT' },
  'model-training': { en: 'Model training & infrastructure', si: 'Model පුහුණුව සහ යටිතල පහසුකම්' },
  'local-inference': { en: 'Local inference', si: 'උපාංගයේ inference' },
  'audio-speech': { en: 'Audio & speech', si: 'හඬ සහ කථනය' },
  'image-video': { en: 'Image & video', si: 'රූප සහ වීඩියෝ' },
  productivity: { en: 'Productivity', si: 'කාර්යක්ෂමතාව' },
} satisfies Record<Category, TaxonomyItem>

export const platforms = {
  antigravity: { en: 'Antigravity', si: 'Antigravity' },
  'claude-code': { en: 'Claude Code', si: 'Claude Code' },
  codex: { en: 'Codex', si: 'Codex' },
  cursor: { en: 'Cursor', si: 'Cursor' },
  windsurf: { en: 'Windsurf', si: 'Windsurf' },
  cli: { en: 'CLI', si: 'CLI' },
  'web-library': { en: 'Web / Library', si: 'Web / Library' },
} satisfies Record<Platform, TaxonomyItem>

export const entryTypes = {
  skill: { en: 'Skill', si: 'Agent Skill' },
  repo: { en: 'Repository', si: 'Repository' },
  mcp: { en: 'MCP server', si: 'MCP server' },
  character: { en: 'Character', si: 'චරිතය' },
  tool: { en: 'Tool', si: 'මෙවලම' },
} satisfies Record<EntryType, TaxonomyItem>

/**
 * Verdicts keep their English word in both languages (Bench 2 decision): they are technical terms, they match
 * the README and audit prompts, and badges stay the same width. `meaning` carries the Sinhala gloss for tooltips
 * and the legend.
 */
export const verdicts = {
  install: { en: 'Install', si: 'Install', meaning: 'Setup එකට දාන්න' },
  conditional: { en: 'Conditional', si: 'Conditional', meaning: 'කොන්දේසි එක්ක විතරක් දාන්න' },
  skip: { en: 'Skip', si: 'Skip', meaning: 'දාන්න එපා' },
  reference: { en: 'Reference', si: 'Reference', meaning: 'දාන්නේ නෑ, reference එකක් විතරයි' },
} satisfies Record<Verdict, TaxonomyItem & { meaning: string }>

export const statuses = {
  active: { en: 'Active', si: 'භාවිතයේ' },
  tried: { en: 'Tried', si: 'අත්හදා බැලූ' },
  saved: { en: 'Saved', si: 'සුරැකි' },
  archived: { en: 'Archived', si: 'සංරක්ෂිත' },
} satisfies Record<Status, TaxonomyItem>

export const domains = {
  'agent-workflows': { en: 'Agent workflows', si: 'Agent workflows' },
  'ui-design': { en: 'UI & design', si: 'UI සහ design' },
  security: { en: 'Security & RE', si: 'Security සහ RE' },
  'hardware-ee': { en: 'Hardware & EE', si: 'Hardware සහ EE' },
  research: { en: 'Research', si: 'Research' },
  'platform-media': { en: 'Platform & media', si: 'Platform සහ media' },
} satisfies Record<Domain, Record<'en' | 'si', string>>
