// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { repos } from '../data'
import { radarFeed } from '../data/radar'
import { legalCopy, topics } from '../components/legalCopy'
import { RepoDetail } from '../components/RepoDetail'

vi.setConfig({ testTimeout: 20_000 })

const agentReach = repos.find((repo) => repo.id === 'agent-reach')!
const library = (query = '') => window.history.replaceState(null, '', `/?tab=library${query}`)
const params = () => Object.fromEntries(new URLSearchParams(window.location.search))

// JSDOM does not implement the native dialog's opening and closing methods.
if (!HTMLDialogElement.prototype.showModal) {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { value(this: HTMLDialogElement) { this.open = true } },
    close: { value(this: HTMLDialogElement) { this.open = false } },
  })
}

beforeEach(() => {
  window.history.replaceState(null, '', '/')
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function stubClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', Object.create(navigator, { clipboard: { value: { writeText } } }))
  return writeText
}

test('opens on My Setup with platform coverage, domain gaps, overlaps and adoption hints', () => {
  render(<App />)
  expect(screen.getByRole('heading', { level: 1, name: 'What is running in my setup' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Setup' })).toHaveAttribute('aria-current', 'page')

  const meters = within(screen.getByRole('region', { name: 'Platform coverage' }))
  expect(meters.getByText('Codex').closest('div')).toHaveTextContent('11/19')

  const coverage = within(screen.getByRole('region', { name: 'Coverage by domain' }))
  const hardware = coverage.getByRole('button', { name: /Hardware & EE/ })
  expect(hardware).toHaveAttribute('aria-expanded', 'true')
  expect(coverage.getByText('None of the 6 lists Codex.')).toBeVisible()
  expect(coverage.getByText('0/6 gap')).toBeVisible()
  fireEvent.click(hardware)
  expect(hardware).toHaveAttribute('aria-expanded', 'false')

  const overlaps = within(screen.getByRole('region', { name: 'Overlap watch' }))
  expect(overlaps.getAllByRole('listitem')).toHaveLength(3)
  fireEvent.click(overlaps.getByRole('button', { name: 'claude-bughunter' }))
  expect(screen.getByRole('dialog', { name: 'Claude BugHunter' })).toBeVisible()
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close details' }))

  expect(within(screen.getByRole('region', { name: 'Ready to adopt' })).getByText('Obsidian Skills')).toBeVisible()
  expect(within(screen.getByRole('region', { name: 'Active, but conditional' })).getAllByRole('button')).toHaveLength(5)
  const budget = within(screen.getByRole('region', { name: 'Token & bloat budget' }))
  expect(budget.getByText('On-demand')).toBeVisible()
  expect(budget.getByText('Skipped bloat')).toBeVisible()
})

test('switches labels and catalog text, records the language in the URL, and remembers the choice', () => {
  const view = render(<App />)
  const header = () => within(screen.getByRole('banner'))
  const sinhala = header().getByRole('button', { name: 'සිංහල + EN' })

  fireEvent.click(sinhala)
  expect(sinhala).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('heading', { level: 1, name: 'මගේ setup එකේ දැන් run වෙන්නේ මොනවද' })).toBeVisible()
  expect(window.location.search).toBe('?lang=si')
  expect(document.documentElement).toHaveAttribute('lang', 'si')

  view.unmount()
  library()
  render(<App />)
  expect(header().getByRole('button', { name: 'සිංහල + EN' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getAllByText(agentReach.bilingual.si.tagline)[0]).toBeVisible()

  fireEvent.click(header().getByRole('button', { name: 'EN' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
  expect(screen.getAllByText(agentReach.bilingual.en.tagline)[0]).toBeVisible()
})

test('navigates between places with history and keeps the URL clean at defaults', () => {
  render(<App />)
  fireEvent.click(screen.getByRole('link', { name: 'Library' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
  expect(window.location.search).toBe('?tab=library')

  fireEvent.click(screen.getByRole('button', { name: 'Buckets' }))
  expect(params()).toEqual({ tab: 'library', view: 'buckets' })
  fireEvent.click(screen.getByRole('button', { name: 'Matrix' }))
  expect(params()).toEqual({ tab: 'library' })

  act(() => {
    window.history.replaceState(null, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  expect(screen.getByRole('heading', { level: 1, name: 'What is running in my setup' })).toBeVisible()
})

test('matrix lists every entry with grouped verdicts, fit marks and overlap status', () => {
  library()
  render(<App />)
  const table = within(screen.getByRole('table'))
  expect(table.getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
    'Compare', 'Repo', 'Stars / License', 'What it actually is', 'Verdict and fit', 'In my setup / Overlap',
  ])
  expect(table.getAllByRole('checkbox')).toHaveLength(repos.length)
  expect(table.getAllByRole('rowheader', { name: /^(Install|Conditional|Reference|Skip) \d+$/ }).map((th) => th.textContent?.split(' ')[0]))
    .toEqual(['Install', 'Conditional', 'Reference', 'Skip'])

  const audit = table.getByRole('button', { name: 'Security Audit Skill' }).closest('tr')!
  expect(within(audit).getByRole('img', { name: 'Supported on Antigravity, Claude Code, Codex' })).toBeVisible()
  expect(audit).toHaveTextContent('Overlaps: claude-bughunter')

  fireEvent.change(screen.getByRole('combobox', { name: 'Sort' }), { target: { value: 'stars' } })
  expect(params()).toEqual({ tab: 'library', sort: 'stars' })
  expect(table.queryByRole('rowheader', { name: /^Install \d+$/ })).not.toBeInTheDocument()
})

test('combines instant search with multi-select pills and clears those filters', () => {
  library('&lang=en')
  render(<App />)
  const search = screen.getByRole('searchbox', { name: 'Search' })
  const verdict = within(screen.getByRole('group', { name: 'Verdict' }))

  fireEvent.change(search, { target: { value: 'voice-cloning' } })
  expect(screen.getByRole('button', { name: 'OmniVoice' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Sherlock' })).not.toBeInTheDocument()

  fireEvent.click(verdict.getByRole('button', { name: /^Conditional/ }))
  expect(screen.getByText('No entries match your search and filters.')).toBeVisible()

  fireEvent.change(search, { target: { value: 'subtitles' } })
  fireEvent.click(verdict.getByRole('button', { name: /^Install/ }))
  expect(screen.getByRole('button', { name: 'Agent Reach' })).toBeVisible()
  expect(screen.getByRole('status')).toHaveTextContent(`1 of ${repos.length} entries`)
  expect(params()).toEqual({ tab: 'library', lang: 'en', q: 'subtitles', verdict: 'conditional,install' })

  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(within(screen.getByRole('table')).getAllByRole('checkbox')).toHaveLength(repos.length)
  expect(search).toHaveFocus()
  expect(params()).toEqual({ tab: 'library', lang: 'en' })
})

test('older filter links land in the Library and respond to history navigation', () => {
  const cliSavedTools = repos.filter((repo) => repo.platforms.includes('cli') && repo.entryType === 'tool' && repo.status === 'saved')
  const webArchivedRepos = repos.filter((repo) => repo.platforms.includes('web-library') && repo.entryType === 'repo' && repo.status === 'archived')

  window.history.replaceState(null, '', '/?platform=cli&type=tool&status=saved')
  render(<App />)
  expect(screen.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
  expect(within(screen.getByRole('group', { name: 'Entry type' })).getByRole('button', { name: /^Tool/ })).toHaveAttribute('aria-pressed', 'true')
  expect(within(screen.getByRole('table')).getAllByRole('checkbox')).toHaveLength(cliSavedTools.length)

  act(() => {
    window.history.replaceState(null, '', '/?platform=web-library&type=repo&status=archived')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  expect(within(screen.getByRole('table')).getAllByRole('checkbox')).toHaveLength(webArchivedRepos.length)
  expect(screen.getByRole('button', { name: 'Higgsfield' })).toBeVisible()
})

test('buckets group entries by category and cards keep the article layout', () => {
  library('&view=buckets')
  render(<App />)
  const security = screen.getByRole('region', { name: /^Security & OSINT/ })
  expect(within(security).getByRole('button', { name: 'Sherlock' })).toBeVisible()

  fireEvent.click(screen.getByRole('button', { name: 'Cards' }))
  expect(screen.getAllByRole('article')).toHaveLength(repos.length)
})

test('in my setup pill narrows to active entries', () => {
  library()
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /^In my setup/ }))
  expect(params()).toEqual({ tab: 'library', status: 'active' })
  expect(within(screen.getByRole('table')).getAllByRole('checkbox')).toHaveLength(19)
})

test('opens the detail drawer and restores focus when dismissed by Escape, backdrop, or button', () => {
  library()
  render(<App />)
  const trigger = screen.getByRole('button', { name: 'Agent Reach' })

  fireEvent.click(trigger)
  const dialog = screen.getByRole('dialog', { name: 'Agent Reach' })
  expect(dialog).toHaveAttribute('aria-modal', 'true')
  expect(within(dialog).getByRole('heading', { name: 'Agent Reach' })).toHaveFocus()
  expect(within(dialog).getByText(agentReach.bilingual.en.overview)).toBeVisible()
  expect(within(dialog).getByRole('link', { name: 'Open repository' })).toHaveAttribute('href', agentReach.repoUrl)
  expect(params()).toEqual({ tab: 'library', repo: 'agent-reach', lang: 'en' })

  fireEvent(dialog, new Event('cancel', { cancelable: true }))
  expect(dialog).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()
  expect(params()).toEqual({ tab: 'library', lang: 'en' })

  fireEvent.click(trigger)
  fireEvent.click(screen.getByRole('dialog'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()

  fireEvent.click(trigger)
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close details' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()
})

test('drawer shows setup overlap, steps with J and K, and adds to compare', () => {
  library('&repo=security-audit-skill')
  render(<App />)
  const dialog = within(screen.getByRole('dialog', { name: 'Security Audit Skill' }))
  expect(dialog.getByText('On-demand')).toBeVisible()
  const overlap = within(dialog.getByRole('region', { name: 'Setup overlap' }))
  expect(overlap.getByRole('button', { name: 'claude-bughunter' })).toBeVisible()

  fireEvent.click(dialog.getByRole('button', { name: 'Add to compare' }))
  expect(dialog.getByRole('button', { name: 'Add to compare' })).toHaveAttribute('aria-pressed', 'true')
  expect(params().compare).toBe('security-audit-skill')

  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'j' })
  expect(screen.getByRole('dialog')).not.toHaveAccessibleName('Security Audit Skill')
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'k' })
  expect(screen.getByRole('dialog', { name: 'Security Audit Skill' })).toBeVisible()
})

test('opens a Sinhala deep link even when the selected entry is filtered out', () => {
  localStorage.setItem('repobench-language', 'en')
  window.history.replaceState(null, '', '/?repo=agent-reach&lang=si&q=sherlock')
  render(<App />)

  const dialog = screen.getByRole('dialog', { name: 'Agent Reach' })
  expect(within(dialog).getByText(agentReach.bilingual.si.verdictReason)).toBeVisible()
  expect(within(dialog).getByText(agentReach.install[0].notes.si)).toBeVisible()

  fireEvent.click(within(dialog).getByRole('button', { name: 'EN' }))
  expect(within(dialog).getByText(agentReach.bilingual.en.verdictReason)).toBeVisible()
  expect(window.location.search).toBe('?repo=agent-reach&lang=en&q=sherlock')

  fireEvent.click(within(dialog).getByRole('button', { name: 'Close details' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Library' })).toHaveFocus()
  expect(window.location.search).toBe('?lang=en&q=sherlock')
})

test('copies the setup commands and shows confirmation', async () => {
  const writeText = stubClipboard()
  window.history.replaceState(null, '', '/?repo=agent-reach')
  render(<App />)

  const dialog = within(screen.getByRole('dialog', { name: 'Agent Reach' }))
  fireEvent.click(dialog.getByRole('button', { name: 'Copy' }))
  expect(await dialog.findByRole('button', { name: 'Copied' })).toBeVisible()
  expect(writeText).toHaveBeenCalledWith(agentReach.install[0].commands.join('\n'))
})

test('compares two ticked entries side by side and exports Markdown', async () => {
  const writeText = stubClipboard()
  library()
  render(<App />)
  fireEvent.click(screen.getByRole('checkbox', { name: 'Select Security Audit Skill for comparison' }))
  fireEvent.click(screen.getByRole('checkbox', { name: 'Select Claude BugHunter for comparison' }))
  const tray = within(screen.getByRole('region', { name: 'Compare' }))
  expect(tray.getByText('2 selected')).toBeVisible()

  fireEvent.click(screen.getByRole('checkbox', { name: 'Select Agent Reach for comparison' }))
  expect(screen.getByText('Compare holds two entries, so security-audit-skill was replaced.')).toBeVisible()
  fireEvent.click(screen.getByRole('checkbox', { name: 'Select Agent Reach for comparison' }))
  fireEvent.click(screen.getByRole('checkbox', { name: 'Select Security Audit Skill for comparison' }))

  fireEvent.click(tray.getByRole('button', { name: 'Compare side by side' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Compare' })).toBeVisible()
  expect(params()).toEqual({ tab: 'compare', compare: 'claude-bughunter,security-audit-skill' })

  const table = within(screen.getByRole('table'))
  expect(table.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['', 'Claude BugHunter', 'Security Audit Skill'])
  expect(table.getByRole('rowheader', { name: /Verdict/ }).closest('tr')).toHaveAttribute('data-differs', 'true')
  expect(table.getByRole('rowheader', { name: /Token cost/ }).closest('tr')).toHaveAttribute('data-differs', 'true')

  fireEvent.click(screen.getByRole('button', { name: 'Swap' }))
  expect(params().compare).toBe('security-audit-skill,claude-bughunter')

  fireEvent.click(screen.getByRole('checkbox', { name: 'Only differences' }))
  expect(table.queryByRole('rowheader', { name: /License/ })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Copy as Markdown' }))
  expect(await screen.findByText('Markdown table copied.')).toBeVisible()
  expect(writeText.mock.calls[0][0]).toMatch(/^\| \| Security Audit Skill \| Claude BugHunter \|/)
}, 15_000)

test('command palette searches with tokens, opens entries and applies filters', () => {
  render(<App />)
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
  const palette = within(screen.getByRole('dialog', { name: 'Search or jump to' }))
  const input = palette.getByRole('combobox', { name: 'Search entries or type a command' })
  expect(input).toHaveFocus()

  fireEvent.change(input, { target: { value: 'kicad' } })
  expect(palette.getAllByRole('option')[0]).toHaveTextContent('KiCAD MCP Server')
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(screen.getByRole('dialog', { name: 'KiCAD MCP Server' })).toBeVisible()
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close details' }))

  fireEvent.click(screen.getByRole('button', { name: 'Search or jump to, Control K' }))
  const again = within(screen.getByRole('dialog', { name: 'Search or jump to' }))
  const tokenInput = again.getByRole('combobox')
  fireEvent.change(tokenInput, { target: { value: 'verdict:install on:cx' } })
  const apply = again.getByRole('option', { name: /Show \d+ matches in the Library/ })
  expect(tokenInput).toHaveAttribute('aria-activedescendant', apply.id)
  fireEvent.keyDown(tokenInput, { key: 'ArrowDown' })
  expect(tokenInput).not.toHaveAttribute('aria-activedescendant', apply.id)
  fireEvent.keyDown(tokenInput, { key: 'ArrowUp' })
  expect(tokenInput).toHaveAttribute('aria-activedescendant', apply.id)
  fireEvent.keyDown(tokenInput, { key: 'Enter' })
  expect(screen.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
  expect(params()).toEqual({ tab: 'library', lang: 'en', platform: 'codex', verdict: 'install' })
})

test('slash opens the palette on Setup and focuses search in the Library, but respects editing and dialogs', () => {
  const view = render(<App />)
  fireEvent.keyDown(document.body, { key: '/' })
  expect(screen.getByRole('dialog', { name: 'Search or jump to' })).toBeVisible()
  view.unmount()

  library()
  render(<App />)
  const search = screen.getByRole('searchbox')
  fireEvent.keyDown(document.body, { key: '/' })
  expect(search).toHaveFocus()
  expect(fireEvent.keyDown(search, { key: '/' })).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Agent Reach' }))
  expect(fireEvent.keyDown(screen.getByRole('dialog'), { key: '/' })).toBe(true)
  expect(search).not.toHaveFocus()
})

test('follows the system theme until a user preference is saved', () => {
  let dark = true
  const listeners = new Set<() => void>()
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('dark') ? dark : false,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }))
  const view = render(<App />)
  const toggle = screen.getByRole('button', { name: 'Dark mode' })
  expect(toggle).toHaveAttribute('aria-pressed', 'true')
  act(() => { dark = false; listeners.forEach((fn) => fn()) })
  expect(document.documentElement.dataset.theme).toBe('light')
  fireEvent.click(toggle)
  expect(localStorage.getItem('repobench-theme')).toBe('dark')
  view.unmount()
  render(<App />)
  expect(document.documentElement.dataset.theme).toBe('dark')
})

test.each(topics)('opens the %s policy in either language while retaining query state', (topic) => {
  window.history.replaceState(null, '', '/?q=sherlock')
  render(<App />)
  const opener = screen.getByRole('link', { name: legalCopy.en[topic][0] })
  fireEvent.click(opener)
  const dialog = within(screen.getByRole('dialog', { name: legalCopy.en[topic][0] }))
  expect(dialog.getByText(legalCopy.en[topic][1])).toBeVisible()
  fireEvent.click(dialog.getByRole('button', { name: 'සිංහල + EN' }))
  expect(dialog.getByText(legalCopy.si[topic][1])).toBeVisible()
  expect(new URLSearchParams(location.search).get('legal')).toBe(topic)
  if (topic === 'ip') expect(dialog.getByRole('link')).toHaveAttribute('href', 'https://github.com/madukamalruk/repobench/issues/new')
  fireEvent.click(dialog.getByRole('button', { name: 'Details වහන්න' }))
  expect(opener).toHaveFocus()
  expect(location.search).toBe('?q=sherlock&lang=si')
})

test('legal deep link preserves the underlying repo and filters', () => {
  window.history.replaceState(null, '', '/?legal=privacy&lang=si&repo=agent-reach&q=sherlock')
  render(<App />)
  const legal = screen.getByRole('dialog', { name: legalCopy.si.privacy[0] })
  fireEvent(legal, new Event('cancel', { cancelable: true }))
  expect(screen.getByRole('dialog', { name: 'Agent Reach' })).toBeVisible()
  expect(location.search).toBe('?lang=si&repo=agent-reach&q=sherlock')
})

test('validates both upstream link protocols at render time', () => {
  const props = {
    repo: agentReach, language: 'en' as const, onLanguageChange: vi.fn(), onClose: vi.fn(), fallbackFocus: { current: null },
    onOpen: vi.fn(), onStep: vi.fn(), inCompare: false, onToggleCompare: vi.fn(),
  }
  const view = render(<RepoDetail {...props} repo={{ ...agentReach, repoUrl: 'javascript:alert(1)', sourceDiscovered: 'data:text/plain,hello' }} />)
  expect(screen.queryByRole('link')).toBeNull()
  view.rerender(<RepoDetail {...props} repo={{ ...agentReach, repoUrl: '//example.org', sourceDiscovered: 'invalid' }} />)
  expect(screen.queryByRole('link')).toBeNull()
  view.rerender(<RepoDetail {...props} repo={{ ...agentReach, repoUrl: 'https://example.org/test', sourceDiscovered: 'http://example.org/source' }} />)
  expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['https://example.org/test', 'http://example.org/source'])
  for (const link of screen.getAllByRole('link')) expect(link).toHaveAttribute('rel', 'noopener noreferrer nofollow')
})

test('radar tab renders trending feed, filters candidates, and copies audit prompt', async () => {
  const writeText = stubClipboard()
  window.history.replaceState(null, '', '/?tab=radar')
  render(<App />)

  expect(screen.getByRole('heading', { level: 1, name: 'Trending Radar' })).toBeVisible()
  expect(screen.getByText(`${radarFeed.candidates.length} of ${radarFeed.candidates.length} candidates`)).toBeVisible()
  expect(screen.getByRole('button', { name: new RegExp(`All days ${radarFeed.candidates.length}`) })).toHaveAttribute('aria-pressed', 'true')

  const first = radarFeed.candidates[0]
  if (first) {
    const firstCard = screen.getByRole('link', { name: first.id }).closest('article')!
    fireEvent.click(within(firstCard).getByRole('button', { name: 'Copy audit prompt' }))
    expect(await within(firstCard).findByRole('button', { name: 'Prompt copied' })).toBeVisible()
    expect(writeText).toHaveBeenCalledWith(
      `Analyze ${first.id} (${first.url}) against my RepoBench setup using repobench-log, check token cost & overlap, and tell me whether to install or skip.`,
    )
  }

  fireEvent.click(screen.getByRole('checkbox', { name: 'Clean repos only' }))
  const cleanCount = radarFeed.candidates.filter(
    (c) => !c.flags.includes('no-license') && !c.flags.includes('thin-description'),
  ).length
  expect(screen.getByText(`${cleanCount} of ${radarFeed.candidates.length} candidates`)).toBeVisible()
}, 15_000)
