import { useCallback, useEffect, useRef, useState } from 'react'
import { projects } from '../data'
import { useFlow, glideTo, wake, place, still, clamp, mix, ease, topOf } from './flow'
import { useSnap } from './snap'
import Visual from './Visual'

const N = projects.length
const idx = (id) => projects.findIndex((p) => p.id === id)
const ROLES = [['vision systems', 'kidshield'], ['market models', 'jepa'], ['connected devices', 'shelfie'], ['safer AI', 'pickleforensics'], ['recommenders', 'matchandgo'], ['sound from data', 'airlab']].map(([t, id]) => [t, idx(id)])
const TALL = [0.5, 0.62, 0.76, 0.88, 0.95, 0.9, 0.78, 0.66, 0.54]
const OPEN = 0.95, EACH = 0.62 // screens of scroll: spreading the bands, then each project

// One screen of scroll. Taken from the page itself, not the window, because a phone's window
// changes height whenever its address bar slides away.
const screenOf = (el) => el.offsetHeight / (1 + OPEN + EACH * N)

export default function Stage({ start }) {
  const wrap = useRef(null), pin = useRef(null), hero = useRef(null), face = useRef(null), head = useRef(null), bands = useRef([])
  const lift = useRef(TALL.map(() => 0)), born = useRef(0), weights = useRef([]), turn = useRef(0)
  const [role, setRole] = useState(0), [on, setOn] = useState(0)

  const goTo = useCallback((i, smooth = true) => {
    const vh = screenOf(wrap.current)
    glideTo(topOf(wrap.current) + vh * (OPEN + EACH * (i + 0.5)), smooth ? undefined : 0)
  }, [])
  useEffect(() => { if (start === 'work') goTo(place.at, false) }, [start, goTo])

  const firstStop = useCallback(() => topOf(wrap.current) + screenOf(wrap.current) * (OPEN + EACH * 0.5), [])
  useSnap(firstStop)

  // The rolling line and the band behind the portrait move as one.
  useEffect(() => {
    if (still()) return
    const t = setInterval(() => { if (!document.hidden && scrollY < innerHeight * 0.4) setRole((r) => (r + 1) % ROLES.length) }, 2600)
    return () => clearInterval(t)
  }, [])
  useEffect(() => { turn.current = ROLES[role][1]; wake() }, [role])

  useFlow((y) => {
    const el = wrap.current; if (!el) return
    const vw = document.documentElement.clientWidth, vh = pin.current.offsetHeight, short = vh < 500 && vw > vh, small = vw < 800 && !short
    const s = (y - topOf(el)) / screenOf(el)
    if (s > OPEN + EACH * N + 1.2) return
    const p = clamp(s / OPEN), raw = clamp((s - OPEN) / EACH, 0, N) - 0.5
    const b0 = Math.floor(raw), f = clamp(b0 + ease(clamp((raw - b0 - 0.27) / 0.46)), 0, N - 1)
    if (!born.current) born.current = performance.now()
    const age = still() ? 9 : (performance.now() - born.current) / 1000
    let busy = age < 2

    const room = small ? vh - hero.current.lastElementChild.offsetTop - hero.current.lastElementChild.offsetHeight - 14 : 0 // left under the buttons for the portrait
    const pad = small ? 14 : Math.max(28, (vw - 1240) / 2), gap = small || short ? 6 : 10
    const top = small ? 142 : short ? 112 : Math.max(150, Math.min(196, vh * 0.21)), foot = small || short ? 14 : 30
    const W = vw - pad * 2, H = vh - top - foot, thin = small ? clamp((H - 300) / 12, 22, 38) : clamp(W * 0.047, short ? 30 : 44, 66)
    const wide = (small ? H : W) - gap * (N - 1) - thin * N
    const cx0 = small ? 14 : Math.max(vw * 0.5, vw / 2 - 20), cx1 = small ? vw - 14 : vw - Math.max(40, (vw - 1240) / 2), cw = (cx1 - cx0 - gap * (N - 1)) / N
    const ch = small ? Math.min(vh * 0.47, room * 1.12) : short ? vh - 84 : vh - 150
    const active = Math.round(f)
    let run = 0
    bands.current.forEach((b, i) => {
      const w = p < 1 ? (i === 0 ? 1 : 0) : ease(clamp(1 - Math.abs(f - i))); weights.current[i] = w
      const want = i === turn.current && p < 0.2 ? 1 : 0, d = want - lift.current[i]; lift.current[i] += d * 0.09; if (Math.abs(d) > 0.004) busy = true
      const e = ease(clamp(p * 1.3 - Math.abs(i - 4) * 0.05)), grow = 1 - (1 - clamp((age - 0.12 - i * 0.07) / 1)) ** 3
      const size = thin + wide * w
      const h0 = ch * (TALL[i] * 0.86 + lift.current[i] * 0.13) * grow
      const A = { x: cx0 + i * (cw + gap), y: vh - h0, w: cw, h: h0 + 40, r: cw / 2 }
      const B = small ? { x: pad, y: top + run, w: W, h: size, r: Math.min(20, size / 2) } : { x: pad + run, y: top, w: size, h: H, r: 28 }
      run += size + gap
      const st = b.style
      st.transform = `translate3d(${mix(A.x, B.x, e).toFixed(2)}px,${mix(A.y, B.y, e).toFixed(2)}px,0)`
      st.width = `${mix(A.w, B.w, e).toFixed(2)}px`; st.height = `${Math.max(0, mix(A.h, B.h, e)).toFixed(2)}px`; st.borderRadius = `${mix(A.r, B.r, e).toFixed(1)}px`
      const seen = clamp((p - 0.82) / 0.18) * clamp(w * 1.9 - 0.75)
      st.setProperty('--lit', (1 - clamp(p * 1.4 - 0.2)).toFixed(3)); st.setProperty('--show', seen.toFixed(3)); st.setProperty('--w', (clamp((p - 0.6) / 0.4) * w).toFixed(3)); st.setProperty('--slim', (clamp((p - 0.8) / 0.2) * clamp(1 - w * 3)).toFixed(3))
      st.setProperty('--cw', `${small ? W : thin + wide}px`); st.setProperty('--chh', `${small ? thin + wide : H}px`)
      b.dataset.on = seen > 0.5; b.tabIndex = p > 0.8 ? 0 : -1
    })
    hero.current.style.cssText = `opacity:${clamp(1 - p * 2.4)};transform:translate3d(0,${-p * 90}px,0);visibility:${p > 0.45 ? 'hidden' : 'visible'}`
    face.current.style.cssText = `${small ? `height:${clamp(room, 120, Math.min(vw * 0.92, vh * 0.5)).toFixed(0)}px;` : ''}transform:translate3d(0,${(ease(clamp(p * 1.5)) * 105 + (1 - (1 - (1 - clamp((age - 0.35) / 1.1)) ** 3)) * 14).toFixed(2)}%,0);opacity:${clamp((age - 0.35) / 0.6)};visibility:${p > 0.7 ? 'hidden' : 'visible'}`
    head.current.style.cssText = `opacity:${clamp((p - 0.7) / 0.3)};transform:translate3d(0,${(1 - clamp((p - 0.7) / 0.3)) * 26}px,0)`
    if (active !== on) setOn(active)
    if (p >= 1) place.at = active
    if (busy) setTimeout(wake, 0)
  })

  const click = (i) => (e) => { if ((weights.current[i] || 0) < 0.6 || scrollY < innerHeight * 0.7) { e.preventDefault(); goTo(i) } else place.at = i }
  return (
    <section className="stagewrap" ref={wrap} style={{ height: `${(1 + OPEN + EACH * N) * 100}svh` }} aria-label="Introduction and selected work">
      <span id="projects" className="anchor" style={{ top: `${(OPEN + EACH * 0.5) * 100}svh` }} />
      <div className="pin" ref={pin}>
        <div className="hero" ref={hero}>
          <h1>Hi, I’m Meher.<br /><span className="dim">I build</span> <span className="roll" aria-hidden="true"><span style={{ transform: `translateY(${(-100 / ROLES.length) * role}%)` }}>{ROLES.map(([t]) => <i key={t}>{t}</i>)}</span></span><span className="sr">AI systems, connected devices and full-stack products.</span></h1>
          <p>I work across computer science and design, specialising in data analytics, AI and fintech. I take projects from the dataset all the way to something people can use.</p>
          <div className="acts"><button className="btn" onClick={() => goTo(0)}>See my work</button><a className="btn line" href="#contact">Get in touch</a></div>
        </div>
        <div className="shead" ref={head}><h2>Selected work</h2><p><b>{projects[on].kind}</b><span>{on + 1} of {N}</span></p></div>
        <div className="bands">
          {projects.map((p, i) => (
            <a key={p.id} className="band tone" href={`#${p.id}`} ref={(el) => { bands.current[i] = el }} style={{ '--pc': p.colour, '--pd': p.deep, viewTransitionName: `band-${p.id}` }} onClick={click(i)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible') && (weights.current[i] || 0) < 0.6) goTo(i) }} aria-label={`${p.name}. ${p.line}`}>
              <span className="slim">{p.name}</span>
              <span className="full"><span className="txt"><b>{p.name}</b><span className="ln">{p.line}</span><span className="tags">{p.tech.slice(0, 4).map((t) => <i key={t}>{t}</i>)}</span><span className="go">Open project</span></span><Visual id={p.id} /></span>
            </a>
          ))}
        </div>
        <img className="face" ref={face} src="./meher-cutout.webp" alt="Meher Bob" width="924" height="1058" />
      </div>
    </section>
  )
}
