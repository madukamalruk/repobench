import { readdir, readFile } from 'node:fs/promises'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { parseRepoEntry, validateCatalogLinks, type RepoEntry } from './src/data/schema'

function validateCatalog(): Plugin {
  return {
    name: 'repobench-validate-catalog',
    apply: 'build',
    async buildStart() {
      const directory = new URL('./src/data/repos/', import.meta.url)
      const files = (await readdir(directory, { withFileTypes: true }))
        .filter((file) => file.isFile() && file.name.endsWith('.json'))

      const entries: RepoEntry[] = []
      for (const { name } of files) {
        const path = `src/data/repos/${name}`
        const source = await readFile(new URL(name, directory), 'utf8')
        let data: unknown

        try {
          data = JSON.parse(source)
        } catch (error) {
          throw new Error(`Invalid JSON in ${path}: ${String(error)}`, { cause: error })
        }

        entries.push(parseRepoEntry(path, data))
      }
      validateCatalogLinks(entries)
    },
  }
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/repobench/' : '/',
  plugins: [{
    name: 'repobench-dev-csp',
    apply: 'serve',
    // Vite's dev client requires module fetches, a WebSocket and a refresh preamble.
    transformIndexHtml(html) {
      return html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '')
    },
  }, react(), tailwindcss(), validateCatalog()],
})
