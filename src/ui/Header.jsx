import { me } from '../data'

export default function Header() {
  return (
    <header className="top">
      <a className="brand" href="#">Meher Bob</a>
      <nav aria-label="Main">
        <a href="#projects">Work</a>
        <a href="#experience">Experience</a>
        <a href="#skills">Skills</a>
        <a href="#contact">Contact</a>
      </nav>
      <a className="cv" href={me.resume} target="_blank" rel="noreferrer">Résumé</a>
    </header>
  )
}
