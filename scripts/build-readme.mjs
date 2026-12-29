// Writes README.md (the GitHub profile page) and its animated banner from src/content.
import { readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const load = (name) => JSON.parse(readFileSync(new URL(`src/content/${name}.json`, root), 'utf8'))
const site = load('site')
const work = load('work')
const research = load('research')
const skills = load('skills')
const builder = load('builder')

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

// Sample questions drop into a test one by one, then each gets its score. Loops every 9 seconds.
const colors = { reading: '#ffe45c', listening: '#93a5ff', speaking: '#ff7354', writing: '#dfe6ff' }
const rows = builder.types
  .map((type, i) => {
    const y = 84 + i * 68
    const share = (type.sampleScore ?? type.points) / type.points
    return `<g class="row" style="animation-delay:${i * 0.35}s">
      <rect x="700" y="${y}" width="432" height="58" rx="9" fill="#151930"/>
      <rect x="716" y="${y + 17}" width="24" height="24" rx="6" fill="${colors[type.id]}"/>
      <text x="756" y="${y + 36}" font-size="21" font-weight="600">${escape(type.label)}</text>
      <rect x="890" y="${y + 25}" width="222" height="9" rx="4.5" fill="#2d3463"/>
      <rect class="bar" style="animation-delay:${i * 0.35}s" x="890" y="${y + 25}" width="${222 * share}" height="9" rx="4.5" fill="${colors[type.id]}"/>
    </g>`
  })
  .join('\n    ')

const words = site.name.split(' ')
const banner = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400" role="img" aria-label="${escape(site.name)}, ${escape(site.hero.role)}">
  <style>
    .row { animation: row 9s infinite both cubic-bezier(.2,.9,.3,1); }
    .bar { transform-box: fill-box; transform-origin: left; animation: bar 9s infinite both ease-out; }
    @keyframes row { 0% { opacity: 0; transform: translateX(-60px); } 7%, 93% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }
    @keyframes bar { 0%, 24% { transform: scaleX(0); } 36%, 100% { transform: scaleX(1); } }
    @media (prefers-reduced-motion: reduce) { .row, .bar { animation: none; } }
  </style>
  <rect width="1200" height="400" rx="16" fill="#0c0e1c"/>
  <rect x="676" y="24" width="480" height="352" rx="18" fill="#2f4dff"/>
  <g fill="#fff" font-family="Archivo, 'Segoe UI', Helvetica, Arial, sans-serif">
    <text x="700" y="64" font-size="24" font-weight="700">${escape(builder.title)}</text>
    ${rows}
    <g font-size="96" font-weight="800" letter-spacing="-3">
      ${words.map((word, i) => `<text x="44" y="${142 + i * 92}">${escape(word)}</text>`).join('\n      ')}
    </g>
    <text x="48" y="${142 + words.length * 92 - 28}" font-size="25" fill="#b9c1ea">
      ${escape(site.hero.role).replace(' and ', ' and|').split('|').map((line, i) => `<tspan x="48" dy="${i ? 34 : 0}">${line}</tspan>`).join('')}
    </text>
  </g>
</svg>
`

const links = [
  ['Portfolio', site.siteUrl],
  ...site.contact.links.filter((l) => l.url && l.label !== 'GitHub').map((l) => [l.label, l.url]),
].filter(([, url]) => url)

const readme = `<a href="${site.siteUrl}"><img src="./banner.svg" alt="${site.name}, ${site.hero.role}" width="100%"></a>

${site.about.lead}

${links.map(([label, url]) => `**[${label}](${url})**`).join(' · ')}

### ${site.headings.work}

${work.map((j) => `**${j.role}, ${j.company}** (${j.period})<br>\n${j.summary}`).join('\n\n')}

### ${site.headings.research}

${research.publications.map((p) => `- ${p.url ? `[${p.title}](${p.url})` : p.title}. *${p.venue}* (${p.year})`).join('\n')}

### ${site.headings.skills}

| | |
|---|---|
${skills.map((s) => `| **${s.name}** | ${s.items.join(', ')} |`).join('\n')}

<!-- Generated from src/content by "npm run readme". Edit the JSON files, not this file. -->
`

writeFileSync(new URL('banner.svg', root), banner)
writeFileSync(new URL('README.md', root), readme)
console.log('Wrote README.md and banner.svg')
