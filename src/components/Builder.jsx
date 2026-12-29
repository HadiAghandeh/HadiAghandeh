import { useEffect, useReducer, useRef, useState } from 'react'
import text from '../content/builder.json'
import { prefersReducedMotion, useInView } from '../hooks.js'

const MAX_ITEMS = 6
const types = Object.fromEntries(text.types.map((t) => [t.id, t]))

const icons = {
  reading: 'M4 5h7a2 2 0 0 1 1 1v13a2 2 0 0 0-1-1H4zM20 5h-7a2 2 0 0 0-1 1v13a2 2 0 0 1 1-1h7z',
  listening: 'M5 15v-3a7 7 0 0 1 14 0v3M5 14h3v5H6a1 1 0 0 1-1-1zM19 14h-3v5h2a1 1 0 0 0 1-1z',
  speaking: 'M12 4a3 3 0 0 0-3 3v4a3 3 0 0 0 6 0V7a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v3',
  writing: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3',
}
function Icon({ type }) {
  return (
    <svg className={`icon ${type}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={icons[type]} />
    </svg>
  )
}

/* ---- State ---- */

const questionOf = (item) => types[item.type].questions[item.variant]
const isAnswered = (answer) => (typeof answer === 'string' ? answer.trim() !== '' : answer !== undefined)

function scoreOf(item, answer) {
  const type = types[item.type]
  if (!isAnswered(answer)) return 0
  if (type.sampleScore !== undefined) return type.sampleScore
  return answer === questionOf(item).answer ? type.points : 0
}

function addItem(state, type) {
  if (state.items.length >= MAX_ITEMS) return state
  const used = state.items.filter((i) => i.type === type).length
  const item = { id: state.nextId, type, variant: used % types[type].questions.length }
  return { ...state, items: [...state.items, item], nextId: state.nextId + 1 }
}

const start = (ids) =>
  ids.reduce(addItem, { stage: 'build', items: [], nextId: 1, current: 0, answers: {} })

function reducer(state, action) {
  switch (action.do) {
    case 'reset':
      return start(['reading', 'listening'])
    case 'add':
      return addItem(state, action.type)
    case 'remove':
      return { ...state, items: state.items.filter((i) => i.id !== action.id), current: 0 }
    case 'up': {
      const items = [...state.items]
      const at = items.findIndex((i) => i.id === action.id)
      if (at > 0) [items[at - 1], items[at]] = [items[at], items[at - 1]]
      return { ...state, items }
    }
    case 'stage':
      return { ...state, stage: action.stage, current: 0 }
    case 'go':
      return { ...state, current: Math.max(0, Math.min(state.items.length - 1, action.to)) }
    case 'answer':
      return { ...state, answers: { ...state.answers, [action.id]: action.value } }
    default:
      return state
  }
}

// The demo plays these in order until the visitor takes over. The ids match start().
const sample = types.writing.questions[0].sample
const cut = (share) => sample.slice(0, Math.round(sample.length * share))
const demo = [
  [1100, { do: 'add', type: 'speaking' }],
  [900, { do: 'add', type: 'writing' }],
  [2000, { do: 'stage', stage: 'take' }],
  [1300, { do: 'answer', id: 1, value: 0 }],
  [1000, { do: 'go', to: 1 }],
  [1700, { do: 'answer', id: 2, value: 1 }],
  [1000, { do: 'go', to: 2 }],
  [1700, { do: 'answer', id: 3, value: true }],
  [1000, { do: 'go', to: 3 }],
  ...[0.2, 0.4, 0.6, 0.8, 1].map((share) => [350, { do: 'answer', id: 4, value: cut(share) }]),
  [1200, { do: 'stage', stage: 'score' }],
  [5500, { do: 'reset' }],
]

/* ---- Stages ---- */

function Build({ state, dispatch }) {
  const full = state.items.length >= MAX_ITEMS
  return (
    <div className="build">
      <div className="palette">
        <p>{full ? text.full : text.addTitle}</p>
        {text.types.map((t) => (
          <button key={t.id} type="button" disabled={full} onClick={() => dispatch({ do: 'add', type: t.id })}>
            <Icon type={t.id} />
            {t.label}
          </button>
        ))}
      </div>
      <ol className="sheet">
        {state.items.length === 0 && <li className="empty">{text.empty}</li>}
        {state.items.map((item, i) => (
          <li key={item.id} className="question">
            <Icon type={item.type} />
            <p>
              <b>{types[item.type].label}, {types[item.type].points} {text.points}</b>
              {questionOf(item).prompt}
            </p>
            {i > 0 && (
              <button type="button" aria-label={`${text.moveUp}: ${questionOf(item).prompt}`} onClick={() => dispatch({ do: 'up', id: item.id })}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
              </button>
            )}
            <button type="button" aria-label={`${text.remove}: ${questionOf(item).prompt}`} onClick={() => dispatch({ do: 'remove', id: item.id })}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Wave({ on }) {
  return (
    <span className={on ? 'wave on' : 'wave'} aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <i key={i} style={{ '--i': i, '--h': 0.3 + 0.7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) }} />
      ))}
    </span>
  )
}

function Audio({ script, auto }) {
  const [playing, setPlaying] = useState(false)
  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  function play() {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const speech = new SpeechSynthesisUtterance(script)
    speech.lang = 'en-GB'
    speech.onend = speech.onerror = () => setPlaying(false)
    setPlaying(true)
    window.speechSynthesis.speak(speech)
  }
  return (
    <div className="media">
      <button type="button" className="round" aria-label={text.listen} onClick={play}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path className="solid" d="M8 5l11 7-11 7z" /></svg>
      </button>
      <Wave on={playing || auto} />
    </div>
  )
}

function Recorder({ done, auto, onDone }) {
  const [recording, setRecording] = useState(false)
  const active = recording || (auto && !done)
  return (
    <>
      <div className="media">
        <button
          type="button"
          className={active ? 'round rec active' : 'round rec'}
          aria-label={recording ? text.stop : text.record}
          onClick={() => {
            if (recording) onDone()
            setRecording(!recording)
          }}
        >
          <i />
        </button>
        <Wave on={active} />
      </div>
      <p className="hint-text">{done && !recording ? text.recorded : text.microphoneNote}</p>
    </>
  )
}

function Take({ state, dispatch, auto }) {
  const item = state.items[state.current]
  if (!item) return <p className="empty">{text.empty}</p>
  const question = questionOf(item)
  const answer = state.answers[item.id]
  const setAnswer = (value) => dispatch({ do: 'answer', id: item.id, value })
  const last = state.current === state.items.length - 1

  return (
    <div className="take">
      <div className="progress" role="img" aria-label={`${state.current + 1} / ${state.items.length}`}>
        {state.items.map((i, n) => <i key={i.id} className={n <= state.current ? 'on' : ''} />)}
      </div>
      <div className="ask" key={item.id}>
        <p className="kind"><Icon type={item.type} />{types[item.type].label}</p>
        <p className="prompt">{question.prompt}</p>
        {question.audio && <Audio script={question.audio} auto={auto} />}
        {question.options && (
          <div className="options">
            {question.options.map((option, n) => (
              <button key={option} type="button" aria-pressed={answer === n} onClick={() => setAnswer(n)}>{option}</button>
            ))}
          </div>
        )}
        {item.type === 'speaking' && <Recorder done={answer === true} auto={auto} onDone={() => setAnswer(true)} />}
        {item.type === 'writing' && (
          <textarea
            id="demo-answer"
            aria-label={text.writeLabel}
            placeholder={text.writeLabel}
            value={answer ?? ''}
            onChange={(e) => setAnswer(e.target.value)}
          />
        )}
      </div>
      <div className="steps-nav">
        <button type="button" disabled={state.current === 0} onClick={() => dispatch({ do: 'go', to: state.current - 1 })}>{text.back}</button>
        <button
          type="button"
          className="main"
          onClick={() => dispatch(last ? { do: 'stage', stage: 'score' } : { do: 'go', to: state.current + 1 })}
        >
          {last ? text.finish : text.next}
        </button>
      </div>
    </div>
  )
}

function Score({ state }) {
  const rows = state.items.map((item) => {
    const type = types[item.type]
    const answer = state.answers[item.id]
    const method = type.sampleScore === undefined ? text.automatic : text.examiner
    return {
      item,
      type,
      score: scoreOf(item, answer),
      note: isAnswered(answer) ? method : text.unanswered,
    }
  })
  const total = rows.reduce((sum, r) => sum + r.score, 0)
  const max = rows.reduce((sum, r) => sum + r.type.points, 0)
  if (!rows.length) return <p className="empty">{text.empty}</p>
  return (
    <div className="score">
      <p className="total">{text.total} <b>{total}</b> / {max}</p>
      <ul>
        {rows.map(({ item, type, score, note }, i) => (
          <li key={item.id}>
            <Icon type={item.type} />
            <p><b>{type.label}</b> {note}</p>
            <span>{score} / {type.points}</span>
            <div className="bar"><i className={item.type} style={{ '--i': i, width: `${(score / type.points) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---- Frame ---- */

export default function Builder() {
  const { ref, inView } = useInView(0.2)
  const [auto, setAuto] = useState(() => !prefersReducedMotion())
  const [state, dispatch] = useReducer(reducer, null, () =>
    start(prefersReducedMotion() ? ['reading', 'listening', 'speaking', 'writing'] : ['reading', 'listening']),
  )
  const [step, setStep] = useState(0)
  const body = useRef(null)

  useEffect(() => {
    if (!auto || !inView) return
    const [delay, action] = demo[step]
    const timer = setTimeout(() => {
      dispatch(action)
      setStep((step + 1) % demo.length)
    }, delay)
    return () => clearTimeout(timer)
  }, [auto, inView, step])

  // Keep the newest question in sight when the list is longer than the panel.
  const count = state.items.length
  useEffect(() => {
    const sheet = body.current.querySelector('.sheet')
    if (sheet) sheet.scrollTop = sheet.scrollHeight
  }, [count])

  const takeOver = () => setAuto(false)
  const replay = () => {
    dispatch({ do: 'reset' })
    setStep(0)
    setAuto(true)
  }

  return (
    <div ref={ref} className="builder" role="group" aria-label={text.label}>
      <div className="builder-top">
        <p>{text.title}</p>
        <button type="button" className="demo-toggle" onClick={auto ? takeOver : replay}>
          {auto ? text.pause : text.play}
        </button>
      </div>
      <div onPointerDownCapture={takeOver} onFocusCapture={takeOver}>
        <div className="stages">
          {Object.entries(text.stages).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={state.stage === id} onClick={() => dispatch({ do: 'stage', stage: id })}>
              {label}
            </button>
          ))}
        </div>
        <div className="builder-body" ref={body}>
          {state.stage === 'build' && <Build state={state} dispatch={dispatch} />}
          {state.stage === 'take' && <Take state={state} dispatch={dispatch} auto={auto} />}
          {state.stage === 'score' && <Score state={state} />}
        </div>
      </div>
      <small>{text.note}</small>
    </div>
  )
}
