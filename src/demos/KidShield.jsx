import { useEffect, useRef, useState } from 'react'

const noise = (seed) => <g>{Array.from({ length: 48 }, (_, i) => <rect key={i} x={(i % 8) * 25} y={Math.floor(i / 8) * 25} width="26" height="26" fill={['#8D7BB4', '#26243A', '#CF7B6D', '#E2C4A4', '#A79FBF', '#B98F69'][(i * seed + (i >> 3) * 3 + (i * i) % 5) % 6]} />)}</g>
const PICS = [
  { t: 'Mountain lake', p: [0.01, 0.93, 0.02, 0.04], el: <><rect width="200" height="150" fill="#DCE7EE" /><path d="M0 92l46-50 34 34 40-52 80 74v52H0z" fill="#A9BCCB" /><path d="M0 100l60-32 52 30 40-22 48 26v48H0z" fill="#8199AC" /><path d="M0 104h200v46H0z" fill="#C3D6E1" /><path d="M30 122h70M84 134h84" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></> },
  { t: 'Withheld: fight scene', bad: true, p: [0.02, 0.05, 0.86, 0.07], el: noise(5) },
  { t: 'Busy beach', p: [0.34, 0.58, 0.01, 0.07], el: <><rect width="200" height="150" fill="#EFE2C8" /><path d="M0 0h200v44q-26 16-52 6t-52 8-50-6-46 8z" fill="#A9CBD6" /><path d="M0 62q24-14 46-6t50 4 52-8 52-6" fill="none" stroke="#fff" strokeWidth="5" />{[[34, 92, "#CF9A8D"], [78, 112, "#8FA5C9"], [122, 88, "#A9BF9A"], [164, 116, "#CF9A8D"], [152, 76, "#B9A6CB"]].map(([x, y, c]) => <g key={x}><rect x={x + 12} y={y - 5} width="16" height="24" rx="3" fill="#fff" /><circle cx={x} cy={y} r="13" fill={c} /><circle cx={x} cy={y} r="3" fill="#fff" /></g>)}</> },
  { t: 'Rugby match', p: [0.01, 0.08, 0.41, 0.5], el: <><rect width="200" height="150" fill="#A8C4A4" /><path d="M40 0h40v150H40zM120 0h40v150h-40z" fill="#9CBA98" /><path d="M100 0v150M14 12h172v126H14z" fill="none" stroke="#fff" strokeWidth="2.5" />{[[84, 70], [92, 82], [78, 86], [60, 40], [48, 112]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6.5" fill="#26243A" />)}{[[98, 72], [104, 86], [96, 94], [138, 44], [146, 108]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6.5" fill="#CF7B6D" />)}</> },
  { t: 'Withheld: adult image', bad: true, p: [0.94, 0.04, 0.01, 0.01], el: noise(7) },
  { t: 'Dinner table', p: [0.01, 0.95, 0.01, 0.03], el: <><rect width="200" height="150" fill="#D9C3AC" />{[[52, 50], [148, 50], [52, 108], [148, 108]].map(([x, y]) => <g key={x + y}><circle cx={x} cy={y} r="24" fill="#fff" /><circle cx={x} cy={y} r="16" fill="#F3EEEA" /><path d={`M${x - 32} ${y - 14}v28M${x + 32} ${y - 14}v28`} stroke="#8D8AA0" strokeWidth="2.5" strokeLinecap="round" /></g>)}<circle cx="100" cy="78" r="17" fill="#A9BF9A" /><circle cx="100" cy="78" r="8" fill="#CF9A8D" /></> },
]
const CLASSES = ['Explicit', 'Safe photo', 'Violent', 'Safe video']

export default function KidShield() {
  const [on, setOn] = useState(true)
  const [ex, setEx] = useState(55), [vi, setVi] = useState(45)
  const [done, setDone] = useState(-1) // index scanned so far
  const [sel, setSel] = useState(3)
  const tm = useRef(0)
  const scan = () => { clearInterval(tm.current); setDone(-1); let i = -1; tm.current = setInterval(() => { i++; setDone(i); if (i >= PICS.length) clearInterval(tm.current) }, 420) }
  useEffect(() => { scan(); return () => clearInterval(tm.current) }, [])
  const flagged = (p) => p[0] * 100 >= ex || p[2] * 100 >= vi
  const cur = PICS[sel], why = cur.p[0] * 100 >= ex ? 'explicit' : cur.p[2] * 100 >= vi ? 'violent' : null
  const wrong = on && done >= PICS.length ? PICS.filter((q) => flagged(q.p) !== !!q.bad) : []
  const verdict = !on ? 'The shield is off. Everything shows.' : done < PICS.length ? 'Scanning the page.' : !wrong.length ? 'Both harmful pictures blurred, nothing innocent touched.'
    : wrong.some((q) => q.bad) ? 'Too loose: something harmful got through.' : `Too strict: “${wrong[0].t}” is blurred too.`

  return (
    <div className="stage ks">
      <div className="win">
        <div className="chrome"><i /><i /><i /><span>kids-homework-help.example</span>
          <button role="switch" aria-checked={on} onClick={() => setOn(!on)}>KidShield {on ? 'on' : 'off'}</button></div>
        <div className="pics">
          {PICS.map((q, i) => {
            const blur = on && i < done && flagged(q.p)
            return (
              <button key={q.t} className={`${blur ? 'blur' : ''} ${on && i === done ? 'scan' : ''}`} aria-pressed={sel === i} aria-label={`${q.t}${blur ? ', blurred' : ''}`} onClick={() => setSel(i)}>
                <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{q.el}</svg>
                {blur ? <b>KidShield<small>{q.p[0] > q.p[2] ? 'explicit' : 'violent'} {Math.round(Math.max(q.p[0], q.p[2]) * 100)}%</small></b> : q.bad ? <em>placeholder</em> : null}
              </button>
            )
          })}
        </div>
      </div>
      <div className="side">
        <h3>{cur.t}</h3>
        <ul className="bars">{CLASSES.map((c, k) => <li key={c}><span>{c}</span><i><u style={{ width: `${cur.p[k] * 100}%` }} className={k === 0 || k === 2 ? 'hot' : ''} />{(k === 0 || k === 2) && <s style={{ left: `${k ? vi : ex}%` }} />}</i><b>{Math.round(cur.p[k] * 100)}%</b></li>)}</ul>
        <p>{why ? `Blurred, because the ${why} score is over its limit.` : 'Shown, because neither harmful score reaches its limit.'}</p>
        <label>Blur explicit at <b>{ex}%</b><input type="range" min="5" max="99" value={ex} onChange={(e) => setEx(+e.target.value)} /></label>
        <label>Blur violent at <b>{vi}%</b><input type="range" min="5" max="99" value={vi} onChange={(e) => setVi(+e.target.value)} /></label>
        <p className="btns"><button className="btn" onClick={scan}>Scan again</button><button className="btn line" onClick={() => { setEx(55); setVi(45) }}>Use my settings</button></p>
      </div>
      <p className="verdict" aria-live="polite">{verdict}</p>
    </div>
  )
}
