import { useMemo, useState } from 'react'
import cities from '../cities.json'
import land from '../land.json'

const ACTS = ['beaches', 'nature', 'culture', 'cuisine', 'nightlife', 'adventure', 'urban', 'wellness']
const ACT_LABEL = { beaches: 'Beaches', nature: 'Nature', culture: 'Culture', cuisine: 'Food', nightlife: 'Nightlife', adventure: 'Adventure', urban: 'City life', wellness: 'Rest' }
const CLIM = { Warm: [25, 35], Mild: [18, 25], Cool: [5, 18], Any: [-20, 45] }
const TIERS = ['Budget', 'Mid-range', 'Luxury']
const X = (lon) => (lon + 170) * (1000 / 350), Y = (lat) => (80 - lat) * (1000 / 350)
const LAND = land.map((r) => 'M' + r.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('L') + 'Z').join('')

export default function MatchGo() {
  const [tier, setTier] = useState(0), [clim, setClim] = useState('Warm'), [acts, setActs] = useState(['beaches', 'cuisine'])
  const [w, setW] = useState({ budget: 25, climate: 20, activity: 35 })
  const [hover, setHover] = useState(null)

  const ranked = useMemo(() => {
    const [lo, hi] = CLIM[clim], sum = w.budget + w.climate + w.activity || 1
    return cities.map((c, i) => {
      const b = Math.max(0, 1 - 0.35 * Math.abs(c[4] - tier))
      const t = c[5]
      const k = t == null ? 0.5 : t >= lo && t <= hi ? 1 : Math.max(0, 1 - Math.min(Math.abs(t - lo), Math.abs(t - hi)) / 15)
      const a = acts.length ? acts.reduce((s, x) => s + c[6 + ACTS.indexOf(x)] / 5, 0) / acts.length : 0.5
      return { i, c, b, k, a, s: (b * w.budget + k * w.climate + a * w.activity) / sum }
    }).sort((p, q) => q.s - p.s)
  }, [tier, clim, acts, w])
  const top = ranked.slice(0, 3), topSet = new Set(top.map((r) => r.i))
  const lo = ranked[ranked.length - 1].s, span = ranked[0].s - lo || 1
  // Labels for neighbouring cities stack in one column instead of overprinting.
  const labels = top.map((r) => ({ n: r.c[0], px: X(r.c[3]), py: Y(r.c[2]) })).sort((p, q) => p.py - q.py)
  labels.forEach((l, i) => {
    const near = labels.filter((o) => Math.abs(o.px - l.px) < 190 && Math.abs(o.py - l.py) < 70), end = Math.max(...near.map((o) => o.px))
    l.right = end > 850; l.x = l.right ? Math.min(...near.map((o) => o.px)) - 18 : end + 18
    const above = labels.slice(0, i).filter((o) => near.includes(o)); l.y = Math.max(l.py + 8, ...above.map((o) => o.y + 28))
  })
  const why = (r) => {
    const v = [[r.b * w.budget, r.b === 1 ? 'right on budget' : 'close to budget'], [r.k * w.climate, r.c[5] == null ? 'temperature unknown' : `${Math.round(r.c[5])}°C on average`], [r.a * w.activity, acts.length ? `strong on ${acts.slice().sort((p, q) => r.c[6 + ACTS.indexOf(q)] - r.c[6 + ACTS.indexOf(p)]).slice(0, 2).map((x) => ACT_LABEL[x].toLowerCase()).join(' and ')}` : 'open to anything']]
    return v.sort((p, q) => q[0] - p[0]).map((x) => x[1]).join(', ')
  }

  return (
    <div className="stage mg">
      <div className="map">
        <svg viewBox="0 0 1000 390" role="img" aria-label={`World map of 500 cities. Best matches: ${top.map((r) => r.c[0]).join(', ')}`}>
          <path d={LAND} fill="#D3E5DB" />
          {ranked.slice().reverse().map((r) => {
            const q = (r.s - lo) / span
            return <circle key={r.i} cx={X(r.c[3])} cy={Y(r.c[2])} r={topSet.has(r.i) ? 10 : 1.8 + q ** 4 * 5.5} fill={topSet.has(r.i) ? '#CF7B6D' : '#33705A'} opacity={topSet.has(r.i) ? 1 : 0.22 + q ** 3 * 0.75} stroke={topSet.has(r.i) ? '#fff' : 'none'} strokeWidth="2.5" onPointerEnter={() => setHover(r)} onPointerLeave={() => setHover(null)} />
          })}
          {labels.map((l) => <text key={l.n} x={l.x} y={l.y} textAnchor={l.right ? 'end' : 'start'} className="mlab">{l.n}</text>)}
        </svg>
        <p className="hov">{hover ? `${hover.c[0]}, ${hover.c[1]}: ${Math.round(hover.s * 100)}% match` : 'Point at a dot to see any city'}</p>
      </div>
      <ol className="tops">{top.map((r) => <li key={r.i}><b>{r.c[0]}</b><span>{r.c[1]}</span><strong>{Math.round(r.s * 100)}%</strong><em>{why(r)}</em></li>)}</ol>
      <div className="ctl">
        <fieldset><legend>Budget</legend>{TIERS.map((t, i) => <button key={t} aria-pressed={tier === i} onClick={() => setTier(i)}>{t}</button>)}</fieldset>
        <fieldset><legend>Weather</legend>{Object.keys(CLIM).map((t) => <button key={t} aria-pressed={clim === t} onClick={() => setClim(t)}>{t}</button>)}</fieldset>
        <fieldset className="wide"><legend>I’m there for</legend>{ACTS.map((t) => <button key={t} aria-pressed={acts.includes(t)} onClick={() => setActs(acts.includes(t) ? acts.filter((x) => x !== t) : [...acts, t])}>{ACT_LABEL[t]}</button>)}</fieldset>
        <fieldset className="wide sl"><legend>What matters most</legend>{[['budget', 'Budget'], ['climate', 'Weather'], ['activity', 'Activities']].map(([k, l]) => <label key={k}>{l} <b>{w[k]}</b><input type="range" min="0" max="60" value={w[k]} onChange={(e) => setW({ ...w, [k]: +e.target.value })} /></label>)}</fieldset>
      </div>
    </div>
  )
}
