import site from '../content/site.json'
import education from '../content/education.json'
import { useInView } from '../hooks.js'
import Heading from './Heading.jsx'

function Levels({ skills }) {
  const { ref, seen } = useInView(0.4)
  const { levels } = education
  return (
    <div ref={ref} className={seen ? 'levels seen' : 'levels'}>
      {skills.map((skill) => (
        <div className="level" key={skill.label}>
          <span>{skill.label}</span>
          <div className="steps" aria-hidden="true">
            {levels.map((level, i) => (
              <i key={level} className={i <= levels.indexOf(skill.level) ? 'on' : ''} style={{ '--i': i }} />
            ))}
          </div>
          <b>{skill.level}</b>
        </div>
      ))}
    </div>
  )
}

export default function Education() {
  const { degrees, languages, nativeLabel } = education
  return (
    <section className="band" id="education">
      <Heading>{site.headings.education}</Heading>
      <div className="study">
        <div>
          {degrees.map((d) => (
            <article className="degree" key={d.title}>
              <p className="period">{d.period}, {d.place}</p>
              <h3>{d.title}</h3>
              <p className="company">{d.school}</p>
              <p>{d.text}</p>
              {d.grade && <p>Final grade <b>{d.grade}</b></p>}
            </article>
          ))}
        </div>
        <div className="languages">
          <h3>{site.headings.languages}</h3>
          {languages.map((l) => (
            <div className="language" key={l.name}>
              <p><b>{l.name}</b>{l.native && <span>{nativeLabel}</span>}</p>
              {l.skills && <Levels skills={l.skills} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
