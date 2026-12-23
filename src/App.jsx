import { useLayoutEffect, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { projects } from './data'
import Home from './views/Home'
import Project from './views/Project'
import Header from './ui/Header'
import Cord from './ui/Cord'
import { glideTo, topOf } from './ui/flow'

// Addresses from the old site, so links already on CVs and in emails keep working.
const OLD = { 'urop-research': 'codetwins' }
const SECTIONS = ['projects', 'experience', 'skills', 'about', 'contact']

function read(hash = location.hash) {
  let h = decodeURIComponent(hash.replace(/^#\/?/, ''))
  if (h.startsWith('#')) h = h.slice(1)
  if (h.startsWith('experience/')) h = 'experience'
  h = h.replace(/^project\//, '')
  if (h.startsWith('Ascenda')) h = 'ascenda'
  h = OLD[h] || h
  const project = projects.find((p) => p.id === h)
  return { project, section: SECTIONS.includes(h) ? h : null }
}
const placeOf = (section) => { const el = section && document.getElementById(section); return el ? topOf(el) - (section === 'projects' ? 0 : 10) : 0 }

export default function App() {
  const [route, setRoute] = useState(read)
  const first = useRef(true)

  useEffect(() => {
    const go = () => {
      const next = read()
      if (!next.project && !route.project) { glideTo(placeOf(next.section)); return }
      const paint = () => flushSync(() => setRoute(next))
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(paint)
      else paint()
    }
    // On the home page, links to a section travel there instead of jumping.
    const click = (e) => {
      const a = e.target.closest?.('a[href^="#"]')
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || route.project) return
      const next = read(a.getAttribute('href'))
      if (next.project || a.classList.contains('skip')) return
      e.preventDefault()
      if (a.getAttribute('href') !== (location.hash || '#')) history.pushState(null, '', a.getAttribute('href'))
      glideTo(placeOf(next.section))
    }
    addEventListener('hashchange', go); addEventListener('click', click)
    return () => { removeEventListener('hashchange', go); removeEventListener('click', click) }
  }, [route])

  useLayoutEffect(() => {
    document.title = route.project ? `${route.project.name} | Meher Bob` : 'Meher Bob | Portfolio'
    const opened = first.current; first.current = false
    if (route.project || !route.section) { scrollTo({ top: 0, behavior: 'instant' }); return }
    if (route.section === 'projects') return // the project wall finds its own place
    if (opened) { glideTo(placeOf(route.section), 0); return }
    const t = setTimeout(() => glideTo(placeOf(route.section)), 420) // from a project: land on the wall, then travel
    return () => clearTimeout(t)
  }, [route])

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus() }}>Skip to content</a>
      <Header />
      <Cord />
      <main id="main" tabIndex={-1}>
        {route.project ? <Project key={route.project.id} p={route.project} /> : <Home start={route.section ? 'work' : null} />}
      </main>
    </>
  )
}
