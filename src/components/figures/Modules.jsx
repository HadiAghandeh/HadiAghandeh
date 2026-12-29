import { useEffect, useState } from 'react'

/** One solid block that splits into separate modules. */
export default function Modules({ before, after, modules, seen }) {
  const [choice, setChoice] = useState(null) // null until the visitor or the intro picks a side
  const split = choice === true

  useEffect(() => {
    if (!seen) return
    const timer = setTimeout(() => setChoice((c) => c ?? true), 700)
    return () => clearTimeout(timer)
  }, [seen])

  return (
    <>
      <div className={split ? 'blocks split' : 'blocks'}>
        {modules.map((name, i) => (
          <span key={name} style={{ '--i': i }}>{name}</span>
        ))}
      </div>
      <div className="switch">
        <button type="button" aria-pressed={!split} onClick={() => setChoice(false)}>{before}</button>
        <button type="button" aria-pressed={split} onClick={() => setChoice(true)}>{after}</button>
      </div>
    </>
  )
}
