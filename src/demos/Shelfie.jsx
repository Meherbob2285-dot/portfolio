import { useEffect, useRef, useState } from 'react'
import { shelfStatus } from '../data'

const KINDS = [
  { n: 'soup tin', el: <><path d="M8 14h44v64H8z" fill="#CF7B6D" /><path d="M8 34h44v20H8z" fill="#fff" /><ellipse cx="30" cy="14" rx="22" ry="5" fill="#EDEFF2" /></> },
  { n: 'juice carton', el: <><path d="M10 22l8-14h24l8 14v56H10z" fill="#E8B896" /><path d="M10 22h40v8H10z" fill="#fff" /><circle cx="30" cy="52" r="11" fill="#EBD28F" /></> },
  { n: 'bottle of oil', el: <><path d="M24 4h12v16c10 6 12 12 12 22v36H12V42c0-10 2-16 12-22z" fill="#8DB398" /><path d="M12 44h36v20H12z" fill="#fff" /></> },
]
const N = 18, STEPS = ['Camera', 'S3', 'Lambda', 'SageMaker', 'Database', 'Dashboard']

export default function ShelfieDemo() {
  const [stock, setStock] = useState(() => Array(N).fill(true))
  const [mode, setMode] = useState('idle') // idle, browsing, flash, sending, done
  const [step, setStep] = useState(-1)
  const [seen, setSeen] = useState([])
  const [log, setLog] = useState([])
  const timers = useRef([]), live = useRef(stock)
  const later = (f, ms) => timers.current.push(setTimeout(f, ms))
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clear, [])

  const change = (next) => {
    live.current = next; setStock(next); clear(); setMode('browsing'); setStep(-1)
    later(() => { setMode('flash'); setStep(0) }, 1700)
    STEPS.forEach((_, i) => i && later(() => { setMode('sending'); setStep(i) }, 1700 + i * 380))
    later(() => {
      const gaps = live.current.flatMap((s, i) => (s ? [] : [i]))
      setSeen(gaps); setMode('done')
      const st = shelfStatus(gaps.length)
      setLog((l) => [{ st, n: gaps.length, k: Date.now() }, ...l].slice(0, 4))
    }, 1700 + STEPS.length * 380)
  }
  const status = shelfStatus(seen.length)
  const text = { idle: 'Shelf full. Camera off.', browsing: 'Someone is here. Camera off.', flash: 'They’ve gone. Taking one photo.', sending: 'Looking for gaps.', done: seen.length ? 'Photo checked.' : 'Shelf full again.' }[mode]

  return (
    <div className="stage sf">
      <div className={`rack ${mode}`}>
        <div className="botrow"><span className="sensor"><i /></span><p aria-live="polite">{text}</p></div>
        <div className="rows">
          {[0, 1, 2].map((r) => (
            <div className="row" key={r}>
              {stock.slice(r * 6, r * 6 + 6).map((s, c) => {
                const i = r * 6 + c, k = KINDS[r]
                return (
                  <button key={i} className={s ? '' : 'out'} aria-label={s ? `Take the ${k.n}` : `Put back the ${k.n}`} onClick={() => change(stock.map((v, j) => (j === i ? !v : v)))}>
                    <svg viewBox="0 0 60 80" aria-hidden="true">{k.el}</svg>
                    {mode === 'done' && seen.includes(i) && <i>gap</i>}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        <div className="snap" />
      </div>
      <div className="staff">
        <h3>Staff dashboard</h3>
        <p className={`status ${status}`}><b>{status}</b><span>Aisle 3, {seen.length} {seen.length === 1 ? 'gap' : 'gaps'}</span></p>
        <ul className="log">{log.length ? log.map((l) => <li key={l.k}>{l.st === 'OK' ? 'Shelf looks fine' : l.st === 'Low' ? `Running low: ${l.n} gaps` : `Restock now: ${l.n} gaps`}</li>) : <li>No alerts yet. Take something.</li>}</ul>
        <button className="btn" onClick={() => change(Array(N).fill(true))}>Restock</button>
      </div>
      <ol className="pipe" aria-label="Where the photo goes">{STEPS.map((s, i) => <li key={s} className={i <= step ? 'on' : ''}>{s}</li>)}</ol>
    </div>
  )
}
