// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { repos } from '../data'
import { legalCopy, topics } from '../components/legalCopy'
import { RepoDetailModal } from '../components/RepoDetailModal'

const agentReach = repos.find((repo) => repo.id === 'agent-reach')!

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

test('switches labels and catalog text, records the language in the URL, and remembers the choice', () => {
  const view = render(<App />)
  const header = () => within(screen.getByRole('banner'))
  const sinhala = header().getByRole('button', { name: 'සිංහල + EN' })

  fireEvent.click(sinhala)

  expect(sinhala).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('heading', { level: 2, name: 'නාමාවලිය' })).toBeVisible()
  expect(screen.getAllByText(agentReach.bilingual.si.tagline)[0]).toBeVisible()
  expect(window.location.search).toBe('?lang=si')
  expect(document.documentElement).toHaveAttribute('lang', 'si')

  view.unmount()
  window.history.replaceState(null, '', '/')
  render(<App />)
  expect(header().getByRole('button', { name: 'සිංහල + EN' })).toHaveAttribute('aria-pressed', 'true')

  fireEvent.click(header().getByRole('button', { name: 'EN' }))
  expect(screen.getByRole('heading', { level: 2, name: 'Catalog' })).toBeVisible()
  expect(screen.getAllByText(agentReach.bilingual.en.tagline)[0]).toBeVisible()
  expect(window.location.search).toBe('?lang=en')
})

test('combines instant search with verdict and category and clears those filters', () => {
  window.history.replaceState(null, '', '/?lang=en')
  render(<App />)
  const search = screen.getByRole('searchbox', { name: 'Search' })
  const verdict = screen.getByRole('combobox', { name: 'Verdict' })
  const category = screen.getByRole('combobox', { name: 'Category' })

  fireEvent.change(search, { target: { value: 'voice-cloning' } })
  expect(screen.getByRole('button', { name: 'OmniVoice' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Sherlock' })).not.toBeInTheDocument()
  expect(new URLSearchParams(window.location.search).get('q')).toBe('voice-cloning')

  fireEvent.change(verdict, { target: { value: 'conditional' } })
  expect(screen.getAllByText('No entries match your search and filters.')[0]).toBeVisible()
  fireEvent.change(search, { target: { value: 'subtitles' } })
  fireEvent.change(category, { target: { value: 'web-research' } })
  expect(screen.getByRole('button', { name: 'Agent Reach' })).toBeVisible()
  expect(screen.getByRole('status')).toHaveTextContent(`1 of ${repos.length} entries`)
  expect(Object.fromEntries(new URLSearchParams(window.location.search))).toEqual({
    lang: 'en', q: 'subtitles', verdict: 'conditional', cat: 'web-research',
  })

  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(screen.getAllByRole('article')).toHaveLength(repos.length)
  expect(search).toHaveFocus()
  expect(window.location.search).toBe('?lang=en')
})

test('initializes the other facets from a shared URL and responds to history navigation', () => {
  const cliSavedTools = repos.filter(
    (repo) => repo.platforms.includes('cli') && repo.entryType === 'tool' && repo.status === 'saved',
  )
  const webArchivedRepos = repos.filter(
    (repo) => repo.platforms.includes('web-library') && repo.entryType === 'repo' && repo.status === 'archived',
  )

  window.history.replaceState(null, '', '/?platform=cli&type=tool&status=saved')
  render(<App />)

  expect(screen.getByRole('combobox', { name: 'Platform' })).toHaveValue('cli')
  expect(screen.getByRole('combobox', { name: 'Entry type' })).toHaveValue('tool')
  expect(screen.getByRole('combobox', { name: 'Status' })).toHaveValue('saved')
  expect(screen.getAllByRole('article')).toHaveLength(cliSavedTools.length)
  expect(screen.getByRole('button', { name: 'Agent Reach' })).toBeVisible()

  act(() => {
    window.history.replaceState(null, '', '/?platform=web-library&type=repo&status=archived')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  expect(screen.getAllByRole('article')).toHaveLength(webArchivedRepos.length)
  expect(screen.getByRole('button', { name: 'OmniVoice' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Higgsfield' })).toBeVisible()
})

test('opens details from a card and restores focus when dismissed by Escape, backdrop, or button', () => {
  render(<App />)
  const card = screen.getByRole('button', { name: 'Agent Reach' })

  fireEvent.click(card)
  const dialog = screen.getByRole('dialog', { name: 'Agent Reach' })
  expect(dialog).toHaveAttribute('aria-modal', 'true')
  expect(within(dialog).getByRole('heading', { name: 'Agent Reach' })).toHaveFocus()
  expect(within(dialog).getByText(agentReach.bilingual.en.overview)).toBeVisible()
  expect(within(dialog).getByRole('link', { name: 'Open repository' })).toHaveAttribute('href', agentReach.repoUrl)
  expect(window.location.search).toBe('?repo=agent-reach&lang=en')

  // Escape on a native dialog dispatches cancel in the browser.
  fireEvent(dialog, new Event('cancel', { cancelable: true }))
  expect(dialog).not.toBeInTheDocument()
  expect(card).toHaveFocus()
  expect(window.location.search).toBe('?lang=en')

  fireEvent.click(card)
  fireEvent.click(screen.getByRole('dialog'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(card).toHaveFocus()

  fireEvent.click(card)
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close details' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(card).toHaveFocus()
})

test('opens a Sinhala deep link even when the selected entry is filtered out', () => {
  localStorage.setItem('repobench-language', 'en')
  window.history.replaceState(null, '', '/?repo=agent-reach&lang=si&q=sherlock')
  render(<App />)

  const dialog = screen.getByRole('dialog', { name: 'Agent Reach' })
  expect(within(dialog).getByText(agentReach.bilingual.si.verdictReason)).toBeVisible()
  expect(within(dialog).getByText(agentReach.install[0].notes.si)).toBeVisible()
  expect(within(dialog).getByRole('button', { name: 'සිංහල + EN' })).toHaveAttribute('aria-pressed', 'true')

  fireEvent.click(within(dialog).getByRole('button', { name: 'EN' }))
  expect(within(dialog).getByText(agentReach.bilingual.en.verdictReason)).toBeVisible()
  expect(window.location.search).toBe('?repo=agent-reach&lang=en&q=sherlock')

  fireEvent.click(within(dialog).getByRole('button', { name: 'Close details' }))
  expect(screen.getByRole('heading', { name: 'Catalog' })).toHaveFocus()
  expect(window.location.search).toBe('?lang=en&q=sherlock')
})

test('copies the setup commands and shows confirmation', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  const navigatorWithClipboard = Object.create(navigator, { clipboard: { value: { writeText } } })
  vi.stubGlobal('navigator', navigatorWithClipboard)
  window.history.replaceState(null, '', '/?repo=agent-reach')
  render(<App />)

  const dialog = within(screen.getByRole('dialog', { name: 'Agent Reach' }))
  fireEvent.click(dialog.getByRole('button', { name: 'Copy' }))

  expect(await dialog.findByRole('button', { name: 'Copied' })).toBeVisible()
  expect(dialog.getByRole('status')).toHaveTextContent('Copied')
  expect(writeText).toHaveBeenCalledWith(agentReach.install[0].commands.join('\n'))
})

test('follows the system theme until a user preference is saved', () => {
  let dark = true
  const listeners = new Set<() => void>()
  vi.stubGlobal('matchMedia', () => ({
    matches: dark,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }))
  const view = render(<App />)
  const toggle = screen.getByRole('button', { name: 'Dark mode' })
  expect(toggle).toHaveAttribute('aria-pressed', 'true')
  act(() => { dark = false; listeners.forEach(fn => fn()) })
  expect(document.documentElement.dataset.theme).toBe('light')
  fireEvent.click(toggle)
  expect(localStorage.getItem('repobench-theme')).toBe('dark')
  view.unmount()
  render(<App />)
  expect(document.documentElement.dataset.theme).toBe('dark')
  fireEvent.click(screen.getByRole('button', { name: 'Dark mode' }))
  expect(localStorage.getItem('repobench-theme')).toBe('light')
})

test('slash focuses search and respects editing and open dialogs', () => {
  render(<App />)
  const search = screen.getByRole('searchbox')
  fireEvent.keyDown(document.body, { key: '/' })
  expect(search).toHaveFocus()
  expect(fireEvent.keyDown(search, { key: '/' })).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Agent Reach' }))
  expect(fireEvent.keyDown(screen.getByRole('dialog'), { key: '/' })).toBe(true)
  expect(search).not.toHaveFocus()
})

test.each(topics)('opens the %s policy in either language while retaining query state', topic => {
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
  fireEvent.click(dialog.getByRole('button', { name: 'විස්තර වසන්න' }))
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
  const props = { repo: agentReach, language: 'en' as const, onLanguageChange: vi.fn(), onClose: vi.fn(), fallbackFocus: { current: null } }
  const view = render(<RepoDetailModal {...props} repo={{ ...agentReach, repoUrl: 'javascript:alert(1)', sourceDiscovered: 'data:text/plain,hello' }} />)
  expect(screen.queryByRole('link')).toBeNull()
  view.rerender(<RepoDetailModal {...props} repo={{ ...agentReach, repoUrl: '//example.org', sourceDiscovered: 'invalid' }} />)
  expect(screen.queryByRole('link')).toBeNull()
  view.rerender(<RepoDetailModal {...props} repo={{ ...agentReach, repoUrl: 'https://example.org/test', sourceDiscovered: 'http://example.org/source' }} />)
  expect(screen.getAllByRole('link').map(link => link.getAttribute('href'))).toEqual(['https://example.org/test', 'http://example.org/source'])
  for (const link of screen.getAllByRole('link')) expect(link).toHaveAttribute('rel', 'noopener noreferrer nofollow')
})

test('quick verdict filters share URL state with the facet selector', () => {
  render(<App />)
  const quick = within(screen.getByRole('group', { name: 'Quick filters' }))
  const install = quick.getByRole('button', { name: /^Install / })
  fireEvent.click(install)
  expect(install).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('combobox', { name: 'Verdict' })).toHaveValue('install')
  expect(location.search).toBe('?verdict=install')
  fireEvent.click(install)
  expect(screen.getAllByRole('article')).toHaveLength(repos.length)
})

test('renders 6-column comparison matrix sorted by stars and opens detail modal', () => {
  window.history.replaceState(null, '', '/?lang=en')
  render(<App />)
  const table = within(screen.getByRole('table'))
  expect(table.getAllByRole('columnheader', { hidden: false }).slice(0, 6).map((th) => th.textContent)).toEqual([
    'Repo',
    'Stars / License',
    'What it actually is',
    'Verdict (Antigravity + Claude + Codex)',
    'Full Overview',
    'Setup Overlap / Duplicate',
  ])

  const sortSelect = screen.getByRole('combobox', { name: 'Sort by' })
  expect(sortSelect).toHaveValue('stars-desc')
  fireEvent.change(sortSelect, { target: { value: 'name' } })
  expect(sortSelect).toHaveValue('name')

  fireEvent.click(table.getByRole('button', { name: /Agent Reach/ }))
  expect(screen.getByRole('dialog', { name: 'Agent Reach' })).toBeVisible()
})
