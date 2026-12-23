import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { projects } from '../data'
import Visual from '../ui/Visual'
import { usePull } from '../ui/pull'
import { useFlow, glideTo, place, clamp, topOf } from '../ui/flow'

const demos = {
  shelfie: lazy(() => import('../demos/Shelfie')),
  kidshield: lazy(() => import('../demos/KidShield')),
  matchandgo: lazy(() => import('../demos/MatchGo')),
  jepa: lazy(() => import('../demos/Jepa')),
  airlab: lazy(() => import('../demos/AirLab')),
  pickleforensics: lazy(() => import('../demos/Pickle')),
  parceleye: lazy(() => import('../demos/ParcelEye')),
  ascenda: lazy(() => import('../demos/Ascenda')),
  codetwins: lazy(() => import('../demos/CodeTwins')),
}

// If a demo can't load or breaks, only the demo is replaced. The rest of the page stays.
class Safe extends Component {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    if (!this.state.broken) return this.props.children
    return <div className="stage wait"><p>The demo didn’t load. <button className="btn" onClick={() => location.reload()}>Load it again</button></p></div>
  }
}

export default function Project({ p }) {
  const Demo = demos[p.id]
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  const prev = projects[projects.indexOf(p) - 1] // above the first project is the list of all work
  const up = prev ? prev.id : 'projects'
  useEffect(() => { place.at = projects.indexOf(p) }, [p])
  const head = useRef(null), nx = useRef(null), pv = useRef(null)
  usePull(pv, nx, useCallback(() => { location.hash = up }, [up]), useCallback(() => { location.hash = next.id }, [next.id]))
  useFlow((y) => {
    if (!head.current) return
    head.current.style.setProperty('--s', clamp(y / head.current.offsetHeight).toFixed(3))
    nx.current.style.setProperty('--n', clamp((y + innerHeight - topOf(nx.current)) / (innerHeight * 0.6)).toFixed(3))
  })
  return (
    <article className="proj tone" style={{ '--pc': p.colour, '--pd': p.deep }}>
      <div className="prev tone" ref={pv} aria-hidden="true" data-band={prev && `band-${prev.id}`} style={{ '--pc': (prev || p).colour, '--pd': (prev || p).deep }}>
        <div className="wrap"><b>{prev ? prev.name : 'All work'}</b><span className="tug"><i /><span>{prev ? 'Keep scrolling up for the previous project' : 'Keep scrolling up to go back'}</span></span></div>
      </div>
      <header className="phead" ref={head} style={{ viewTransitionName: `band-${p.id}` }}>
        <div className="wrap pin2">
          <div>
            <a className="back" href="#projects">Back to all work</a>
            <h1>{p.name}</h1>
            <p className="lead">{p.lead}</p>
            <p className="acts">
              <a className="btn" href="#demo" onClick={(e) => { e.preventDefault(); glideTo(topOf(document.getElementById('demo'))) }}>Try the demo</a>
              {p.live && <a className="btn line" href={p.live} target="_blank" rel="noreferrer">{p.liveLabel}</a>}
              {p.code && <a className="btn line" href={p.code} target="_blank" rel="noreferrer">See the code</a>}
              {p.video && <a className="btn line" href={`https://youtu.be/${p.video}`} target="_blank" rel="noreferrer">Watch the video</a>}
            </p>
          </div>
          <div className="pv"><Visual id={p.id} /></div>
          <p className="meta"><span>{p.role}</span><span>{p.period}</span>{p.award && <b>{p.award}</b>}</p>
        </div>
      </header>

      <section className="demo wrap" id="demo">
        <div className="dhead"><h2>{p.demo}</h2><p>{p.demoLead}</p></div>
        <Safe><Suspense fallback={<div className="stage wait">Setting up the demo…</div>}><Demo /></Suspense></Safe>
        <p className="note">{p.demoNote}</p>
      </section>

      <section className="wrap facts"><dl>{p.facts.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl></section>
      <Steps how={p.how} />
      <section className="wrap split"><h2>What I did</h2><ul className="did">{p.did.map((d) => <li key={d}>{d}</li>)}</ul></section>
      {(p.shot || p.video) && <section className="wrap media">{p.shot && <a className="shot" href={p.live} target="_blank" rel="noreferrer"><img src={p.shot} alt={p.shotAlt} loading="lazy" /><span>{p.liveLabel}</span></a>}{p.video && <Video p={p} />}</section>}
      <section className="wrap split ends"><h2>Good to know</h2><div>{p.honest && <p>{p.honest}</p>}<ul className="tags">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul></div></section>

      <a className="next tone" ref={nx} href={`#${next.id}`} style={{ '--pc': next.colour, '--pd': next.deep, viewTransitionName: `band-${next.id}` }}>
        <span className="wrap"><span><small>Next project</small><b>{next.name}</b><em>{next.line}</em><span className="tug" aria-hidden="true"><i /><span>Keep scrolling to open</span></span></span><Visual id={next.id} /></span>
      </a>
    </article>
  )
}

// Five steps on one line that fills as the page scrolls.
function Steps({ how }) {
  const ref = useRef(null)
  useFlow((y) => {
    if (!ref.current) return
    const t = clamp((y + innerHeight * 0.82 - topOf(ref.current)) / (innerHeight * 0.5))
    ref.current.style.setProperty('--t', t.toFixed(3))
    ;[...ref.current.children].forEach((c, i) => { c.style.setProperty('--on', clamp((t * how.length - i) * 2).toFixed(3)) })
  })
  return <section className="wrap steps"><h2>How it works</h2><ol ref={ref}>{how.map((h) => <li key={h}>{h}</li>)}</ol></section>
}

// Plays in the page on the live site. Previews that block YouTube get a plain link instead.
const canEmbed = /github\.io$|^localhost$|^127\./.test(location.hostname)
function Video({ p }) {
  const [on, setOn] = useState(false)
  if (on) return <iframe className="vid" src={`https://www.youtube-nocookie.com/embed/${p.video}?autoplay=1`} title={`${p.name} video`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
  return (
    <a className="vid poster" href={`https://youtu.be/${p.video}`} target="_blank" rel="noreferrer" onClick={(e) => { if (canEmbed) { e.preventDefault(); setOn(true) } }}>
      <Visual id={p.id} /><svg className="play" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" /><path d="M24 18l20 12-20 12z" /></svg><span>Watch the {p.name} video</span>
    </a>
  )
}
