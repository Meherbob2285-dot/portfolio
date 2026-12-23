import { useMemo, useRef, useState } from 'react'
import { projects, experience, skillGroups, me } from '../data'
import Stage from '../ui/Stage'
import { useFlow, clamp, topOf } from '../ui/flow'

export default function Home({ start }) {
  return (
    <>
      <Stage start={start} />
      <div className="sheet"><About /><Experience /><Skills /></div>
      <Contact />
    </>
  )
}

const SAY = 'I like the part where a model becomes something people use. Before I trained models I designed campaigns, so I care about how a system feels as much as how it scores.'
function About() {
  const ref = useRef(null), words = useRef([])
  useFlow((y) => {
    if (!ref.current) return
    const t = clamp((y + innerHeight * 0.86 - topOf(ref.current)) / (innerHeight * 0.62 + ref.current.offsetHeight * 0.4)) * (words.current.length + 5)
    words.current.forEach((w, i) => { if (w) w.style.opacity = 0.16 + 0.84 * clamp((t - i) / 5) })
  })
  return (
    <section className="about wrap" id="about">
      <p className="say" ref={ref}>{SAY.split(' ').map((w, i) => <span key={i} ref={(e) => { words.current[i] = e }}>{w} </span>)}</p>
      <div className="more">
        <p>I study Computer Science and Design at the Singapore University of Technology and Design, and work there as a research assistant on the security of AI models.</p>
        <ul>
          <li><b>CloudsineAI Artificial Intelligence Award</b><span>for KidShield</span></li>
          <li><b>Undergraduate Merit Scholarship</b><span>SUTD, all four years</span></li>
          <li><b>Global Citizen Scholarship</b><span>IB Diploma, GIIS Singapore</span></li>
          <li><b>Teaching Assistant</b><span>Modelling and Analysis, SUTD</span></li>
        </ul>
      </div>
    </section>
  )
}

const WASH = [['#F5DDC8', '#CBD8EF'], ['#F2D2CD', '#CBE3D7'], ['#F2E7C6', '#D6D1EE'], ['#DDE6CB', '#E6D2E4'], ['#C8E0E7', '#F2D2CD']]
function Experience() {
  const list = useRef(null), dot = useRef(null), items = useRef([])
  const [now, setNow] = useState(0)
  useFlow((y) => {
    const l = list.current; if (!l) return
    const mark = y + innerHeight * 0.44, a = topOf(l), t = clamp((mark - a - 8) / (l.offsetHeight - 60))
    dot.current.style.transform = `translate3d(0,${(t * (l.offsetHeight - 60)).toFixed(1)}px,0)`; l.style.setProperty('--t', t.toFixed(4))
    let k = 0
    items.current.forEach((el, i) => { const d = topOf(el) - mark; if (d < 12) k = i })
    items.current.forEach((el) => { const b = topOf(el), h = el.offsetHeight, out = b > mark ? (b - mark) / 220 : mark > b + h ? (mark - b - h) / 220 : 0; el.style.opacity = 1 - 0.68 * clamp(out) })
    if (k !== now) setNow(k)
  })
  const e = experience[now]
  return (
    <section className="exp" id="experience">
      <div className="wash" aria-hidden="true"><i style={{ background: WASH[now][0] }} /><i style={{ background: WASH[now][1] }} /></div>
      <div className="wrap ex">
        <div className="hold">
          <h2>Where I’ve worked</h2>
          <p className="year" aria-hidden="true">{String(e.year).split('').map((d, i) => <span key={i}><i style={{ transform: `translateY(${-10 * +d}%)` }}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <b key={n}>{n}</b>)}</i></span>)}</p>
          <p className="when" aria-hidden="true">{e.when}</p>
        </div>
        <ol className="tl" ref={list}><span className="dot" ref={dot} aria-hidden="true" />
          {experience.map((x, i) => (
            <li key={x.company} ref={(el) => { items.current[i] = el }}>
              <p className="date">{x.when}</p><h3>{x.role}</h3><p className="co">{x.company}, {x.place}</p>
              <ul>{x.points.map((q) => <li key={q}>{q}</li>)}</ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Skills() {
  const rows = useMemo(() => Object.entries(projects.reduce((m, p) => { p.tech.forEach((t) => { (m[t] ||= []).push(p.id) }); return m }, {})).filter(([, v]) => v.length > 1).sort((a, b) => b[1].length - a[1].length), [])
  const box = useRef(null), [hot, setHot] = useState(null)
  useFlow((y) => {
    if (!box.current) return
    const t = (y + innerHeight * 0.92 - topOf(box.current)) / (innerHeight * 0.75)
    projects.forEach((_, i) => box.current.style.setProperty(`--g${i}`, clamp(t * 1.5 - i * 0.055).toFixed(3)))
  })
  return (
    <section className="skills wrap" id="skills">
      <div className="skh"><h2>What I work with</h2><p>Each band is one of the nine projects. A dot means I used that tool to build it.</p></div>
      <div className="grid" ref={box} onPointerLeave={() => setHot(null)}>
        <div className="cols" aria-hidden="true"><span />{projects.map((p, i) => <i key={p.id} className="tone" style={{ '--pc': p.colour, '--pd': p.deep, transform: `scaleY(var(--g${i}, 1))` }} />)}</div>
        <table>
          <thead><tr><td />{projects.map((p) => <th key={p.id} scope="col"><a href={`#${p.id}`}>{p.name.replace('kleF', 'kle\u200bF')}</a></th>)}</tr></thead>
          <tbody>{rows.map(([t, v]) => <tr key={t} className={hot && hot !== t ? 'off' : ''} onPointerEnter={() => setHot(t)}><th scope="row">{t}</th>{projects.map((p, i) => <td key={p.id}>{v.includes(p.id) && <span className="tone" style={{ '--pc': p.colour, '--pd': p.deep, opacity: `calc(var(--g${i}, 1) * 4 - 3)` }}><em className="sr">Used</em></span>}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <dl className="groups">{skillGroups.map(([g, list]) => <div key={g}><dt>{g}</dt><dd><ul>{list.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>)}</dl>
    </section>
  )
}

function Contact() {
  const [copied, setCopied] = useState(false), box = useRef(null)
  useFlow((y) => { if (box.current) box.current.style.setProperty('--r', clamp((y + innerHeight - topOf(box.current)) / (box.current.offsetHeight * 0.95)).toFixed(3)) })
  const copy = async () => { try { await navigator.clipboard.writeText(me.email); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* the address is on screen */ } }
  return (
    <footer className="contact" id="contact" ref={box}>
      <div className="wrap">
        <h2>Have a role in mind?<br /><span>Let’s talk about it.</span></h2>
        <p className="mail"><a href={`mailto:${me.email}`}>{me.email}</a><button className="btn light" onClick={copy}>{copied ? 'Copied' : 'Copy email'}</button></p>
        <ul className="links">
          <li><a href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li><li><a href={me.github} target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a href={me.resume} target="_blank" rel="noreferrer">Résumé</a></li><li><a href={`tel:${me.phone.replace(/ /g, '')}`}>{me.phone}</a></li>
        </ul>
      </div>
      <div className="wrap rise" aria-hidden="true">{projects.map((p, i) => <i key={p.id} style={{ background: p.colour, height: `${[34, 48, 62, 78, 92, 82, 66, 52, 38][i]}%`, transform: `translateY(calc(${100 + Math.abs(i - 4) * 14}% * (1 - var(--r, 1))))` }} />)}</div>
    </footer>
  )
}
