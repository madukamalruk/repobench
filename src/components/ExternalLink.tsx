import type { ReactNode } from 'react'

export function ExternalLink({ url, children }: { url: string; children: ReactNode }) {
  let parsed: URL
  try { parsed = new URL(url) } catch { return null }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
  return <a href={parsed.href} target="_blank" rel="noopener noreferrer nofollow">{children}</a>
}
