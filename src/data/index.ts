import { parseRepoEntry, validateCatalogLinks } from './schema'

const repoModules = import.meta.glob('./repos/*.json', { eager: true, import: 'default' })

export const repos = Object.entries(repoModules).map(([path, data]) => parseRepoEntry(path, data))

validateCatalogLinks(repos)
