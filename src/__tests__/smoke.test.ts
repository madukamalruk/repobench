// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, expect, test } from 'vitest'
import { App } from '../App'

afterEach(cleanup)

test('renders the RepoBench brand and the setup home heading', () => {
  window.history.replaceState(null, '', '/')
  render(createElement(App))

  expect(screen.getByRole('link', { name: 'RepoBench' })).toBeVisible()
  expect(screen.getByRole('heading', { level: 1, name: 'What is running in my setup' })).toBeVisible()
})
