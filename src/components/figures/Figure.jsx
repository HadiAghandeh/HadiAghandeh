import { useInView } from '../../hooks.js'
import Modules from './Modules.jsx'
import Broadcast from './Broadcast.jsx'

// "type" in work.json picks one of these.
const figures = { modules: Modules, broadcast: Broadcast }

export default function Figure({ type, title, caption, ...data }) {
  const { ref, inView, seen } = useInView()
  const Drawing = figures[type]
  if (!Drawing) return null
  return (
    <figure ref={ref} className={`figure ${type}${seen ? ' seen' : ''}`}>
      <h4>{title}</h4>
      <Drawing {...data} inView={inView} seen={seen} />
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
