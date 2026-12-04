import { RepoBenchIcon } from './BrandAssets'

function HeroArtwork() {
  return (
    <svg className="rb-hero-artwork" viewBox="0 0 500 360" fill="none" focusable="false" aria-hidden="true">
      <g className="rb-art-guides" stroke="currentColor" strokeWidth="1">
        <path d="M36 42h428v273H36zM250 24v309M19 178h462" strokeDasharray="3 7" />
        <path d="M36 58V42h16m396 0h16v16M36 299v16h16m412-16v16h-16" />
        <ellipse cx="250" cy="179" rx="200" ry="115" strokeDasharray="2 6" />
        <ellipse cx="250" cy="179" rx="166" ry="94" />
        <path d="M58 136h17m-8.5-8.5v17m352 88h17m-8.5-8.5v17M112 272h12m-6-6v12m264-196h12m-6-6v12" />
      </g>
      <g className="rb-art-stack" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
        <path className="rb-art-layer-base" d="m250 152 131 70v13l-131 73-131-73v-13z" />
        <path d="m119 222 131 73 131-73m-131 73v13" />
        <path className="rb-art-layer-mid" d="m250 107 131 70v13l-131 73-131-73v-13z" />
        <path d="m119 177 131 73 131-73m-131 73v13" />
        <path className="rb-art-layer-top" d="m250 59 131 70v17l-131 73-131-73v-17z" />
        <path className="rb-art-edge" d="m119 129 131 73 131-73m-131 73v17" />
        <path className="rb-art-inset" d="m250 71 107 58-107 59-107-59z" strokeDasharray="2 4" />
        <path className="rb-art-edge" d="m189 131 61-34 61 34-61 34z" />
        <path className="rb-art-mark" d="m227 120-14 9 14 9m46-18 14 9-14 9m-17-25-12 33" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g className="rb-art-nodes" fill="currentColor">
        <circle cx="250" cy="59" r="3" /><circle cx="381" cy="129" r="3" />
        <circle cx="119" cy="129" r="3" /><circle cx="250" cy="202" r="3" />
        <circle cx="99" cy="235" r="2.5" /><circle cx="401" cy="122" r="2.5" />
      </g>
    </svg>
  )
}

export function EditorialHero({ eyebrow, title, emphasis, description, action, href }: {
  eyebrow: string
  title: string
  emphasis: string
  description: string
  action: string
  href: string
}) {
  return (
    <section className="rb-hero rb-bg-noise" aria-labelledby="rb-hero-title">
      <div className="rb-hero-wallpaper rb-bg-spotlight" aria-hidden="true"><div className="rb-bg-grid" /></div>
      <div className="rb-hero-content">
        <p className="rb-hero-eyebrow"><span aria-hidden="true" />{eyebrow}</p>
        <h1 id="rb-hero-title">{title}{' '}<span>{emphasis}</span></h1>
        <p className="rb-hero-description">{description}</p>
        <a className="rb-primary-action" href={href}>{action}<RepoBenchIcon name="arrowDown" size={17} /></a>
      </div>
      <HeroArtwork />
    </section>
  )
}
