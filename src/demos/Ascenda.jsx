import { useEffect, useMemo, useState } from 'react'
import cities from '../cities.json'

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '')
function lev(a, b) { // edit distance where a swap of neighbours counts once, best over prefixes of b
  let pp, p = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1) } pp = p; p = c }
  return [p[b.length], Math.min(...p)]
}
const HOTELS = ['The Paper Lantern', 'Harbour Rooms', 'Hotel Marigold', 'Number Nine', 'The Quiet House', 'Station Hotel', 'Casa Azul', 'The Long Stay']

export default function Ascenda() {
  const [q, setQ] = useState('signapore'), [pick, setPick] = useState(null), [n, setN] = useState(0)
  const hits = useMemo(() => {
    const a = norm(q.trim()); if (!a) return []
    return cities.map((c) => { const b = norm(c[0]), [full, pre] = lev(a, b); const d = Math.min(full, pre + 0.4 + Math.max(0, b.length - a.length) * 0.05); return { c, d, s: Math.max(0, 1 - d / Math.max(a.length, 3)) } }).filter((h) => h.s > 0.4).sort((x, y) => x.d - y.d).slice(0, 5)
  }, [q])
  useEffect(() => { if (!pick || n >= 5) return; const t = setTimeout(() => setN(n + 1), n ? 900 : 700); return () => clearTimeout(t) }, [pick, n])
  const seed = pick ? [...pick[0]].reduce((s, ch) => s + ch.charCodeAt(0), 0) : 0
  const rows = pick ? HOTELS.map((h, i) => ({ h, at: 1 + ((i * 3 + seed) % 5), p: 70 + pick[4] * 85 + (((seed + 31) * (i * i * 7 + 13)) % 97) })) : []
  const ready = rows.filter((r) => r.at <= n).sort((a, b) => a.p - b.p)
  return (
    <div className="stage as">
      <div className="search">
        <label htmlFor="dest">Where to?</label>
        <input id="dest" value={q} autoComplete="off" spellCheck="false" onChange={(e) => { setQ(e.target.value); setPick(null) }} />
        <p className="try">Try {['bankok', 'pariss', 'reykavik', 'kula lumpr'].map((t) => <button key={t} onClick={() => { setQ(t); setPick(null) }}>{t}</button>)}</p>
        <ul className="hits">{hits.map((h) => <li key={h.c[0] + h.c[1]}><button aria-pressed={pick === h.c} onClick={() => { setPick(h.c); setN(0) }}><b>{h.c[0]}</b><span>{h.c[1]}</span><em>{h.d < 0.01 ? 'exact' : `${Math.round(h.s * 100)}% alike`}</em></button></li>)}{!hits.length && <li className="none">{q.trim() ? 'Nothing close to that. Try a big city.' : 'Type a city.'}</li>}</ul>
      </div>
      <div className="results">
        {pick ? <>
          <h3>{pick[0]}</h3>
          <p aria-live="polite">{n < 5 ? `Asked suppliers ${n + 1} ${n ? 'times' : 'time'}, still waiting` : `All ${ready.length} prices are in`}</p>
          <ol className="polls" aria-hidden="true">{[1, 2, 3, 4, 5].map((i) => <li key={i} className={i <= n ? 'on' : ''} />)}</ol>
          <ul>{ready.map((r, i) => <li key={r.h}><span>{r.h}</span>{i === 0 && n === 5 && <em>cheapest</em>}<b>S${r.p}</b></li>)}{Array.from({ length: rows.length - ready.length }, (_, i) => <li key={i} className="ghost"><span /><b /></li>)}</ul>
        </> : <p className="pickme">Pick a match and I’ll fetch some prices.</p>}
      </div>
    </div>
  )
}
