import site from '../content/site.json'

export default function Contact() {
  const { contact, footer, name } = site
  return (
    <footer className="band contact" id="contact">
      <h2>{contact.title}</h2>
      <p>{contact.text}</p>
      <div className="contact-links">
        {contact.links.filter((link) => link.url).map((link) => (
          <a className="button" key={link.label} href={link.url}>{link.label}</a>
        ))}
      </div>
      <small>{name}. {footer}</small>
    </footer>
  )
}
