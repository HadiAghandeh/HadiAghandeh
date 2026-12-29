import site from '../content/site.json'
import Builder from './Builder.jsx'

export default function Hero() {
  const { hero, name } = site
  return (
    <section className="hero">
      <div className="hero-text">
        <h1>{name}</h1>
        <p className="hero-role">{hero.role}</p>
        <p>{hero.intro}</p>
        <a className="button" href={hero.primaryAction.href}>{hero.primaryAction.label}</a>
      </div>
      <Builder />
    </section>
  )
}
