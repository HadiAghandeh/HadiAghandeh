import { useEffect, useRef, useState } from 'react'
import research from '../content/research.json'
import { prefersReducedMotion, useInView } from '../hooks.js'
import BandDiagram, { stateOf } from './BandDiagram.jsx'

/** The tunnel transistor's energy bands, with a gate voltage the visitor can change. */
export default function Bands() {
  const { bands } = research
  const { ref, seen } = useInView(0.4)
  const [gate, setGate] = useState(() => (prefersReducedMotion() ? 0.85 : 0))
  const touched = useRef(false)

  // Switch the transistor on once, when it is first seen.
  useEffect(() => {
    if (!seen || prefersReducedMotion()) return
    const timer = setTimeout(() => !touched.current && setGate(0.85), 900)
    return () => clearTimeout(timer)
  }, [seen])

  return (
    <div ref={ref} className="bands-wrap">
      <BandDiagram gate={gate} labels={bands} />
      <div className="gate">
        <label htmlFor="gate">{bands.sliderLabel}</label>
        <input
          id="gate"
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={gate}
          aria-valuetext={bands[stateOf(gate)]}
          onChange={(e) => {
            touched.current = true
            setGate(Number(e.target.value))
          }}
        />
        <strong>{bands[stateOf(gate)]}</strong>
        <small>{bands.caption}</small>
      </div>
    </div>
  )
}
