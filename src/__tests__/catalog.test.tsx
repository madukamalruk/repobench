// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { repos } from '../data'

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
  const sinhala = screen.getByRole('button', { name: 'සිංහල + EN' })

  fireEvent.click(sinhala)

  expect(sinhala).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('heading', { name: 'නාමාවලිය' })).toBeVisible()
  expect(screen.getByText(agentReach.bilingual.si.tagline)).toBeVisible()
  expect(window.location.search).toBe('?lang=si')
  expect(document.documentElement).toHaveAttribute('lang', 'si')

  view.unmount()
  window.history.replaceState(null, '', '/')
  render(<App />)
  expect(screen.getByRole('button', { name: 'සිංහල + EN' })).toHaveAttribute('aria-pressed', 'true')

  fireEvent.click(screen.getByRole('button', { name: 'EN' }))
  expect(screen.getByRole('heading', { name: 'Catalog' })).toBeVisible()
  expect(screen.getByText(agentReach.bilingual.en.tagline)).toBeVisible()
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
  expect(screen.getByText('No entries match your search and filters.')).toBeVisible()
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
