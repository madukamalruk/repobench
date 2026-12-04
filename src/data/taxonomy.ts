import type { Category, Domain, EntryType, Platform, Status, Verdict } from './schema'

type TaxonomyItem = {
  en: string
  si: string
  color: `#${string}`
}

export const categories = {
  'agent-workflows': { en: 'Agent workflows', si: 'Agent වැඩ ප්‍රවාහ', color: '#5b21b6' },
  'web-research': { en: 'Web & research', si: 'Web සහ පර්යේෂණ', color: '#075985' },
  'developer-tooling': { en: 'Developer tools', si: 'Developer මෙවලම්', color: '#1e40af' },
  'data-engineering': { en: 'Data engineering', si: 'දත්ත ඉංජිනේරුකරණය', color: '#115e59' },
  'security-osint': { en: 'Security & OSINT', si: 'ආරක්ෂාව සහ OSINT', color: '#9f1239' },
  'model-training': { en: 'Model training & infrastructure', si: 'Model පුහුණුව සහ යටිතල පහසුකම්', color: '#92400e' },
  'local-inference': { en: 'Local inference', si: 'උපාංගයේ inference', color: '#3730a3' },
  'audio-speech': { en: 'Audio & speech', si: 'හඬ සහ කථනය', color: '#86198f' },
  'image-video': { en: 'Image & video', si: 'රූප සහ වීඩියෝ', color: '#9d174d' },
  productivity: { en: 'Productivity', si: 'කාර්යක්ෂමතාව', color: '#166534' },
} satisfies Record<Category, TaxonomyItem>

export const platforms = {
  antigravity: { en: 'Antigravity', si: 'Antigravity', color: '#3730a3' },
  'claude-code': { en: 'Claude Code', si: 'Claude Code', color: '#9a3412' },
  codex: { en: 'Codex', si: 'Codex', color: '#334155' },
  cursor: { en: 'Cursor', si: 'Cursor', color: '#3f3f46' },
  windsurf: { en: 'Windsurf', si: 'Windsurf', color: '#115e59' },
  cli: { en: 'CLI', si: 'CLI', color: '#166534' },
  'web-library': { en: 'Web / Library', si: 'Web / Library', color: '#075985' },
} satisfies Record<Platform, TaxonomyItem>

export const entryTypes = {
  skill: { en: 'Skill', si: 'Agent Skill', color: '#5b21b6' },
  repo: { en: 'Repository', si: 'Repository', color: '#334155' },
  mcp: { en: 'MCP server', si: 'MCP server', color: '#075985' },
  character: { en: 'Character', si: 'චරිතය', color: '#86198f' },
  tool: { en: 'Tool', si: 'මෙවලම', color: '#115e59' },
} satisfies Record<EntryType, TaxonomyItem>

export const verdicts = {
  install: { en: 'Install', si: 'ස්ථාපනය කරන්න', color: '#166534' },
  conditional: { en: 'Conditional', si: 'කොන්දේසි සහිතව', color: '#92400e' },
  skip: { en: 'Skip', si: 'මඟ හරින්න', color: '#991b1b' },
  reference: { en: 'Reference', si: 'යොමුවක් ලෙස', color: '#334155' },
} satisfies Record<Verdict, TaxonomyItem>

export const statuses = {
  active: { en: 'Active', si: 'භාවිතයේ', color: '#166534' },
  tried: { en: 'Tried', si: 'අත්හදා බැලූ', color: '#5b21b6' },
  saved: { en: 'Saved', si: 'සුරැකි', color: '#075985' },
  archived: { en: 'Archived', si: 'සංරක්ෂිත', color: '#475569' },
} satisfies Record<Status, TaxonomyItem>

export const domains = {
  'agent-workflows': { en: 'Agent workflows', si: 'Agent workflows' },
  'ui-design': { en: 'UI & design', si: 'UI සහ design' },
  security: { en: 'Security & RE', si: 'Security සහ RE' },
  'hardware-ee': { en: 'Hardware & EE', si: 'Hardware සහ EE' },
  research: { en: 'Research', si: 'Research' },
  'platform-media': { en: 'Platform & media', si: 'Platform සහ media' },
} satisfies Record<Domain, Record<'en' | 'si', string>>
