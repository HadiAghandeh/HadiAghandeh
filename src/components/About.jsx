import site from '../content/site.json'

export default function About() {
  const { about } = site
  return (
    <section className="band about">
      <img src={`${import.meta.env.BASE_URL}${about.photo}`} alt={about.photoAlt} width="250" height="250" />
      <p className="lead">{about.lead}</p>
      <div className="about-text">
        {about.paragraphs.map((text) => <p key={text}>{text}</p>)}
      </div>
    </section>
  )
}
