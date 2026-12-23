import { useEffect, useRef, useState } from 'react'

const START = [{ n: 'Priority box', x: 190, y: 232, w: 120, h: 84, c: '#E2C4A4', m: '#CF7B6D' }, { n: 'Shoe box', x: 340, y: 254, w: 104, h: 62, c: '#EEDCC4', m: '#6483BD' }, { n: 'Your parcel', x: 474, y: 216, w: 96, h: 100, c: '#CFAA86', m: '#8DB398' }]
const F = { x: 130, y: 60, w: 480, h: 310 } // what the camera can see

export default function ParcelEye() {
  const [ps, setPs] = useState(START), [log, setLog] = useState([]), [t, setT] = useState(0)
  const drag = useRef(null), svg = useRef(null), missing = useRef(new Set())
  useEffect(() => { const i = setInterval(() => setT((v) => v + 1), 1000); return () => clearInterval(i) }, [])
  const seen = (p) => { const cx = p.x + p.w / 2, cy = p.y + p.h / 2; return cx > F.x && cx < F.x + F.w && cy > F.y && cy < F.y + F.h }
  useEffect(() => {
    ps.forEach((p) => {
      const gone = !seen(p)
      if (gone && !missing.current.has(p.n)) { missing.current.add(p.n); setLog((l) => [{ k: Math.random(), a: `${p.n} has left the frame`, b: 'Tap to watch the camera' }, ...l].slice(0, 3)) }
      if (!gone && missing.current.has(p.n)) { missing.current.delete(p.n); setLog((l) => [{ k: Math.random(), a: `${p.n} is back`, b: 'Tracking again' }, ...l].slice(0, 3)) }
    })
  }, [ps])
  const pt = (e) => { const m = svg.current.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y] }
  const down = (i) => (e) => { const [x, y] = pt(e); drag.current = { i, dx: x - ps[i].x, dy: y - ps[i].y }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { const d = drag.current; if (!d) return; const [x, y] = pt(e); setPs((q) => q.map((p, i) => (i === d.i ? { ...p, x: Math.max(4, Math.min(736 - p.w, x - d.dx)), y: Math.max(-10, Math.min(430 - p.h, y - d.dy)) } : p))) }
  const key = (i) => (e) => { const v = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (v) { e.preventDefault(); setPs((q) => q.map((p, j) => (j === i ? { ...p, x: p.x + v[0], y: p.y + v[1] } : p))) } }
  return (
    <div className="stage pe">
      <svg ref={svg} className="cam" viewBox="0 0 740 430" onPointerMove={move} onPointerUp={() => { drag.current = null }}>
        <rect width="740" height="430" fill="#EEF1F8" /><use href="#scene" opacity=".45" /><g clipPath="url(#fr)" ><g id="scene"><rect x="0" y="0" width="740" height="316" fill="#F7F8FB" /><path d="M0 316h740v114H0z" fill="#DDE3EE" /><path d="M150 90h90v70h-90zM262 90h90v70h-90zM374 90h90v70h-90zM486 90h90v70h-90zM598 90h90v70h-90zM38 90h90v70h-90z" fill="#E6EAF3" /></g></g>
        <clipPath id="fr"><rect {...{ x: F.x, y: F.y, width: F.w, height: F.h }} rx="6" /></clipPath>
        <path d={`M${F.x} 316h${F.w}`} stroke="#26243A" strokeWidth="5" />
        {ps.map((p, i) => { const s = seen(p); return (
          <g key={p.n} transform={`translate(${p.x} ${p.y})`} tabIndex={0} role="button" aria-label={`${p.n}, ${s ? 'tracked' : 'missing'}. Move with arrow keys.`} onPointerDown={down(i)} onKeyDown={key(i)} className="pbox">
            <rect width={p.w} height={p.h} fill={p.c} opacity={s ? 1 : 0.55} /><path d={`M${p.w / 2 - 9} 0h18v${p.h}h-18z`} fill="#fff" opacity=".4" />
            {s ? <><rect width={p.w} height={p.h} fill={p.m} opacity=".38" /><rect width={p.w} height={p.h} fill="none" stroke={p.m} strokeWidth="3" /><rect x="-1.5" y="-27" width={p.n.length * 8.4 + 14} height="25" fill={p.m} /><text x="6" y="-9" className="ptag">{p.n}</text></> : <text x={p.w / 2} y={p.h / 2 + 5} className="ptag dk" textAnchor="middle">lost</text>}
          </g>) })}
        <rect {...{ x: F.x, y: F.y, width: F.w, height: F.h }} rx="6" fill="none" stroke="#26243A" strokeWidth="2.5" pointerEvents="none" />
        <g pointerEvents="none"><circle cx="152" cy="82" r="6" fill="#CF7B6D" opacity={t % 2 ? 1 : 0.3} /><text x="166" y="87" className="ptag dk">Live camera</text></g>
      </svg>
      <div className="phone"><div className="scr"><p className="clock">9:41</p><div aria-live="polite">{log.length ? log.map((l) => <div className="push" key={l.k}><b>ParcelEye</b><span>{l.a}</span><small>{l.b}</small></div>) : <p className="quiet">All three parcels in view</p>}</div>
        <button className="btn" onClick={() => setPs(START)}>Put them back</button></div></div>
    </div>
  )
}
