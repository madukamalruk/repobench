import type { SVGProps } from 'react'

type LogoProps = {
  size?: number
  variant?: 'mark' | 'full'
  className?: string
}

export function RepoBenchLogo({ size = 32, variant = 'mark', className }: LogoProps) {
  return (
    <span className={['rb-logo', className].filter(Boolean).join(' ')} lang="en">
      <svg
        width={size} height={size} viewBox="0 0 32 32" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        role={variant === 'mark' ? 'img' : undefined}
        aria-label={variant === 'mark' ? 'RepoBench' : undefined}
        aria-hidden={variant === 'full' || undefined}
        focusable="false"
      >
        <rect x="1" y="1" width="30" height="30" rx="8" />
        <path d="M8 16l4-4m-4 4 4 4m12-4-4-4m4 4-4 4m-2-11-4 14" />
      </svg>
      {variant === 'full' && <span>RepoBench</span>}
    </span>
  )
}

const iconPaths = {
  arrowDown: <path d="M12 4v15m-6-6 6 6 6-6" />,
  arrowUpRight: <path d="M6 18 18 6M8 6h10v10" />,
  search: <><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4 4" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" /></>,
  moon: <path d="M20.7 14A8.6 8.6 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z" />,
  repo: <><path d="M5 18V5a2 2 0 0 1 2-2h12v18H8a3 3 0 0 1 0-6h11M9 7h6" /></>,
  skill: <path d="m13 2-8 12h6l-1 8 9-12h-6l1-8Z" />,
  mcp: <><rect x="8" y="8" width="8" height="8" rx="2" /><path d="M10 8V4m4 4V4m-4 16v-4m4 4v-4M4 10h4m-4 4h4m8-4h4m-4 4h4" /></>,
  character: <><circle cx="12" cy="8" r="3" /><path d="M5 20v-1a7 7 0 0 1 14 0v1" /></>,
  tool: <path d="M14 7a5 5 0 0 0-6.5 6.5l-4 4a2.1 2.1 0 0 0 3 3l4-4A5 5 0 0 0 17 10l-3 2-2-2 2-3Z" />,
  star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
} as const

export type RepoBenchIconName = keyof typeof iconPaths

export function RepoBenchIcon({ name, size = 20, ...props }: SVGProps<SVGSVGElement> & {
  name: RepoBenchIconName
  size?: number
}) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"
      {...props} aria-hidden="true" focusable="false"
    >
      {iconPaths[name]}
    </svg>
  )
}
