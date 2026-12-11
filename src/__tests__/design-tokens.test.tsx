// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { VerdictBadge } from '../components/Marks'
import * as taxonomy from '../data/taxonomy'

afterEach(cleanup)

const here = dirname(fileURLToPath(import.meta.url))
const read = (path: string) => readFileSync(join(here, path), 'utf8')
const tokens = read('../design-system/tokens.css')
const bench = read('../design-system/bench.css').replace(/\/\*[\s\S]*?\*\//g, '')

describe('type role tokens', () => {
  test('bench.css sets no raw px font sizes', () => {
    expect(bench.match(/font-size:\s*[\d.]+px/g) ?? []).toEqual([])
  })

  test('every role has an English and a Sinhala size, line height and weight', () => {
    const roles = ['caption', 'label', 'body-sm', 'body', 'lede', 'title-sm', 'title', 'display']
    const block = (selector: string) => {
      const start = tokens.indexOf(`${selector} {`)
      return tokens.slice(start, tokens.indexOf('\n}', start))
    }
    for (const script of [':root, [lang|="en"]', '[lang|="si"]']) {
      for (const role of roles) {
        for (const part of ['size', 'line', 'weight']) expect(block(script)).toContain(`--rb-${part}-${role}:`)
      }
    }
    for (const role of roles) expect(tokens).toContain(`--rb-type-${role}:`)
  })

  test('Sinhala headings cap at weight 600 and Sinhala text never drops under 13px', () => {
    const si = tokens.slice(tokens.indexOf('[lang|="si"] {'), tokens.indexOf('\n}', tokens.indexOf('[lang|="si"] {')))
    for (const [, weight] of si.matchAll(/--rb-weight-[\w-]+:\s*(\d+)/g)) expect(Number(weight)).toBeLessThanOrEqual(600)
    for (const [, size] of si.matchAll(/--rb-size-[\w-]+:\s*(\d+)px/g)) expect(Number(size)).toBeGreaterThanOrEqual(13)
  })

  test('mono is used only for Latin identifiers', () => {
    const monoRules = [...bench.matchAll(/([^{}]+)\{[^}]*var\(--rb-type-mono\)/g)].map(([, selector]) => selector.trim())
    const allowed = /^(\.slug|\.fit-mark|\.id-chip|\.id-link|\.tray-chip|kbd|\.command-line code|\.command-block pre)$/
    for (const selector of monoRules.flatMap((rule) => rule.split(',').map((part) => part.trim()))) {
      expect(selector).toMatch(allowed)
    }
    expect(bench).not.toMatch(/\.(eyebrow|meta|pill-count|tab-count|kind-tag|gap-chip|differs-tag)\b[^{]*\{[^}]*--rb-font-mono/)
  })
})

describe('Sinhala web font', () => {
  test('is self-hosted from src/assets/fonts with swap and a Sinhala-only unicode-range', () => {
    const face = tokens.slice(tokens.indexOf('@font-face'), tokens.indexOf('}', tokens.indexOf('@font-face')))
    expect(face).toContain('url("../assets/fonts/noto-sans-sinhala-subset.woff2") format("woff2")')
    expect(face).toContain('font-display: swap')
    expect(face).toContain('unicode-range: U+0D80-0DFF, U+200C-200D')
    const font = readFileSync(join(here, '../assets/fonts/noto-sans-sinhala-subset.woff2'))
    expect(font.subarray(0, 4).toString('latin1')).toBe('wOF2')
  })

  test('sits in the sans stack after the system face and never in the mono stack', () => {
    const sans = tokens.match(/--rb-font-sans:([^;]+);/)![1]
    const mono = tokens.match(/--rb-font-mono:([^;]+);/)![1]
    expect(sans.indexOf('system-ui')).toBeLessThan(sans.indexOf('"RB Sinhala"'))
    expect(mono).not.toContain('Sinhala')
  })
})

describe('colour tokens', () => {
  test('control borders and radar roles exist in both themes', () => {
    const dark = tokens.slice(tokens.indexOf(':root[data-theme="dark"]'))
    for (const name of ['--rb-border-control', '--rb-radar-bg', '--rb-radar-border', '--rb-radar-text']) {
      expect(tokens.split(':root[data-theme="dark"]')[0]).toContain(`${name}:`)
      expect(dark).toContain(`${name}:`)
    }
  })

  test('taxonomy carries labels only, so tokens.css is the one place colour lives', () => {
    for (const group of Object.values(taxonomy)) {
      for (const item of Object.values(group)) expect(item).not.toHaveProperty('color')
    }
  })
})

describe('verdict labels', () => {
  test('keep the English word in Sinhala mode, with the Sinhala meaning as the tooltip', () => {
    for (const verdict of Object.values(taxonomy.verdicts)) {
      expect(verdict.si).toBe(verdict.en)
      expect(verdict.meaning).toMatch(/[඀-෿]/)
    }

    render(<VerdictBadge verdict="conditional" language="si" />)
    const badge = screen.getByText('Conditional')
    expect(badge).toHaveAttribute('lang', 'en')
    expect(badge).toHaveAttribute('title', taxonomy.verdicts.conditional.meaning)
  })

  test('have no tooltip in English mode', () => {
    render(<VerdictBadge verdict="install" language="en" />)
    expect(screen.getByText('Install')).not.toHaveAttribute('title')
  })
})
