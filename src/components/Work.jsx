import site from '../content/site.json'
import jobs from '../content/work.json'
import Heading from './Heading.jsx'
import Figure from './figures/Figure.jsx'

export default function Work() {
  return (
    <section className="band" id="work">
      <Heading>{site.headings.work}</Heading>
      {jobs.map((job) => (
        <article className={job.figure ? 'job' : 'job plain'} key={job.company}>
          <div className="job-text">
            <p className="period">{[job.period, job.place].filter(Boolean).join(', ')}</p>
            <h3>{job.role}</h3>
            <p className="company">{job.company}</p>
            <p>{job.summary}</p>
            {job.points && <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>}
            {job.tags && <p className="tags">{job.tags.map((tag) => <span key={tag}>{tag}</span>)}</p>}
          </div>
          {job.figure && <Figure {...job.figure} />}
        </article>
      ))}
    </section>
  )
}
