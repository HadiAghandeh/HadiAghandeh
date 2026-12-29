import site from '../content/site.json'
import skills from '../content/skills.json'
import { useInView } from '../hooks.js'
import Heading from './Heading.jsx'

/** A skill group drawn as a chip, with one skill on each pin. */
function Chip({ name, items }) {
  const { ref, seen } = useInView(0.4)
  const half = Math.ceil(items.length / 2)
  const pins = (list, side, offset) => (
    <ul className={side}>
      {list.map((item, i) => <li key={item} style={{ '--i': i + offset }}>{item}</li>)}
    </ul>
  )
  return (
    <article ref={ref} className={seen ? 'chip seen' : 'chip'}>
      {pins(items.slice(0, half), 'left', 0)}
      <h3>{name}</h3>
      {pins(items.slice(half), 'right', half)}
    </article>
  )
}

export default function Skills() {
  return (
    <section className="band skills" id="skills">
      <Heading>{site.headings.skills}</Heading>
      <div className="chips">
        {skills.map((group) => <Chip key={group.name} {...group} />)}
      </div>
    </section>
  )
}
