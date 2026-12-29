import { useState } from 'react'
import site from '../content/site.json'
import research from '../content/research.json'
import { useInView } from '../hooks.js'
import Bands from './Bands.jsx'
import Heading from './Heading.jsx'

function Device({ active, label }) {
  const { ref, seen } = useInView(0.3)
  const part = (id) => `part ${id}${active === id ? ' active' : ''}`
  return (
    <svg ref={ref} className={seen ? 'device seen' : 'device'} viewBox="0 0 900 400" role="img" aria-label={label}>
      <defs>
        <linearGradient id="doping">
          <stop offset="0" stopColor="#c9d5ff" />
          <stop offset="1" stopColor="#4f74ff" />
        </linearGradient>
      </defs>
      <g className="layer">
        <g className={part('junction')}>
          <rect x="20" y="155" width="310" height="90" fill="#ff7354" />
          <rect x="330" y="155" width="270" height="90" fill="#c9d5ff" />
          <rect className="hint" x="322" y="146" width="16" height="108" rx="4" />
        </g>
        <g className={part('doping')}>
          <rect x="600" y="155" width="280" height="90" fill="url(#doping)" />
          <path className="hint-line" d="M600 238C690 238 690 166 880 166" />
        </g>
      </g>
      <g className={`layer down ${part('oxide')}`}>
        <rect x="330" y="133" width="270" height="22" fill="#fff" />
      </g>
      <g className={`layer up ${part('oxide')}`}>
        <rect x="330" y="245" width="270" height="22" fill="#fff" />
      </g>
      <g className={`layer down late ${part('gate')}`}>
        <rect x="330" y="35" width="105" height="98" fill="#ffe45c" />
        <rect x="435" y="35" width="165" height="98" fill="#e0a92e" />
      </g>
      <g className={`layer up late ${part('gate')}`}>
        <rect x="330" y="267" width="105" height="98" fill="#ffe45c" />
        <rect x="435" y="267" width="165" height="98" fill="#e0a92e" />
      </g>
      <g className="device-labels" aria-hidden="true">
        <text x="165" y="207">{research.bands.source}</text>
        <text x="465" y="207">{research.bands.channel}</text>
        <text x="740" y="207">{research.bands.drain}</text>
      </g>
      <g className="carriers" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx="0" cy={172 + (i % 3) * 28} r="6" style={{ '--i': i }} />
        ))}
      </g>
    </svg>
  )
}

export default function Research() {
  const { parts, publications } = research
  const [active, setActive] = useState(parts[0].id)
  const current = parts.find((p) => p.id === active)

  return (
    <section className="band research" id="research">
      <Heading>{site.headings.research}</Heading>
      <p className="lead">{site.headings.researchIntro}</p>
      <div className="device-wrap">
        <Device active={active} label={research.deviceLabel} />
        <div className="device-info">
          <div className="part-buttons">
            {parts.map((p) => (
              <button key={p.id} type="button" aria-pressed={p.id === active} onClick={() => setActive(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
          <p aria-live="polite">{current.text}</p>
          <small>{research.deviceNote}</small>
        </div>
      </div>
      <div className="papers">
        {publications.map((paper) => (
          <article key={paper.title}>
            <b>{paper.year}</b>
            <h3>{paper.title}</h3>
            <p>{paper.authors} <cite>{paper.venue}</cite></p>
            {paper.url && <a href={paper.url} target="_blank" rel="noreferrer">{research.linkLabel}</a>}
          </article>
        ))}
      </div>
      <Bands />
    </section>
  )
}
