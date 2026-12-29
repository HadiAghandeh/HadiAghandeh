import site from './content/site.json'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Work from './components/Work.jsx'
import Research from './components/Research.jsx'
import Skills from './components/Skills.jsx'
import Education from './components/Education.jsx'
import Contact from './components/Contact.jsx'

export default function App() {
  return (
    <>
      <header className="nav">
        <a className="nav-name" href="#top">{site.name}</a>
        <nav aria-label="Sections">
          {site.nav.map((item) => (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
        </nav>
      </header>
      <main id="top">
        <Hero />
        <About />
        <Work />
        <Research />
        <Skills />
        <Education />
      </main>
      <Contact />
    </>
  )
}
