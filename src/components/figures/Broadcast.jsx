import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '../../hooks.js'

const screens = [[15, 18], [50, 12], [85, 18], [15, 82], [50, 88], [85, 82]]

/** One screen sends an action to the server, which pushes it to all of them. */
export default function Broadcast({ inView }) {
  const [round, setRound] = useState({ id: 0, from: 0 })
  const send = (from) => setRound((r) => ({ id: r.id + 1, from }))

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return
    const timer = setTimeout(() => send((round.from + 2) % screens.length), round.id ? 3600 : 500)
    return () => clearTimeout(timer)
  }, [inView, round])

  return (
    <div className="network">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {screens.map(([x, y], i) => <line key={i} x1={x} y1={y} x2="50" y2="50" />)}
      </svg>
      <div className="server" aria-hidden="true"><i /><i /><i /></div>
      {round.id > 0 && screens.map(([x, y], i) => (
        <span
          key={`${round.id}-${i}`}
          className="packet push"
          style={{ '--x': `${x}%`, '--y': `${y}%` }}
        />
      ))}
      {round.id > 0 && (
        <span
          key={round.id}
          className="packet send"
          style={{ '--x': `${screens[round.from][0]}%`, '--y': `${screens[round.from][1]}%` }}
        />
      )}
      {screens.map(([x, y], i) => (
        <button
          key={i}
          type="button"
          aria-label={`Send an update from screen ${i + 1}`}
          className={round.id && round.from === i ? 'screen sender' : 'screen'}
          style={{ left: `${x}%`, top: `${y}%` }}
          onClick={() => send(i)}
        >
          <i key={round.id} className={round.id ? 'flash' : ''} />
        </button>
      ))}
    </div>
  )
}
