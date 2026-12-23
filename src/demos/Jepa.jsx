import { useRef, useState } from 'react'
import useCanvas, { calm } from './useCanvas'

// ---------- an invented market with calm and stormy spells ----------
const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.28318 * r())
const LEN = 1400, WIN = 60, H = 20, IN = 6, HID = 14, BATCH = 128
const std = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length) }
function market() {
  const r = rng(11), ret = [], price = [100]
  let storm = false, v = 0.6
  for (let i = 0; i < LEN; i++) { if (r() < (storm ? 1 / 70 : 1 / 130)) storm = !storm; v += ((storm ? 2 : 0.6) - v) * 0.12; const x = gauss(r) * v + (storm ? -0.05 : 0.06); ret.push(x); price.push(price[i] * (1 + x / 100)) }
  const feats = [], fut = []
  for (let t = WIN; t < LEN - H; t++) {
    const w = ret.slice(t - WIN, t), a = std(w), b = std(w.slice(-20)), p = price.slice(t - WIN, t + 1), hi = Math.max(...p)
    feats.push([a, b, b / a, w.reduce((x, y) => x + y, 0), (hi - p[WIN]) / hi, w.reduce((x, y) => x + Math.abs(y), 0) / WIN])
    fut.push(std(ret.slice(t, t + H)))
  }
  for (let k = 0; k < IN; k++) { const c = feats.map((f) => f[k]), m = c.reduce((x, y) => x + y, 0) / c.length, s = std(c); feats.forEach((f) => { f[k] = (f[k] - m) / s }) }
  return { price, feats, fut }
}
const M = market(), N = M.feats.length - H

// ---------- a two-layer encoder, a linear predictor, and Adam, written out by hand ----------
const SIZES = { A: HID * IN, a: HID, B: 2 * HID, b: 2, P: 4, p: 2 }
function fresh() {
  const r = rng((Math.random() * 1e9) | 0), w = {}, m = {}, v = {}
  for (const k in SIZES) { w[k] = Float64Array.from({ length: SIZES[k] }, () => (k === 'A' ? 0.45 : k === 'B' ? 0.5 : k === 'P' ? 0.4 : 0) * gauss(r)); m[k] = new Float64Array(SIZES[k]); v[k] = new Float64Array(SIZES[k]) }
  return { w, m, v, t: 0, r, loss: 0, hist: [] }
}
function enc(w, x) {
  const h = new Float64Array(HID), z = [w.b[0], w.b[1]]
  for (let i = 0; i < HID; i++) { let s = w.a[i]; for (let j = 0; j < IN; j++) s += w.A[i * IN + j] * x[j]; h[i] = Math.tanh(s); z[0] += w.B[i] * h[i]; z[1] += w.B[HID + i] * h[i] }
  return { h, z }
}
function step(net, reg) {
  const { w } = net, g = {}; for (const k in SIZES) g[k] = new Float64Array(SIZES[k])
  const back = (x, h, dz) => { for (let i = 0; i < HID; i++) { g.B[i] += dz[0] * h[i]; g.B[HID + i] += dz[1] * h[i]; const dh = (dz[0] * w.B[i] + dz[1] * w.B[HID + i]) * (1 - h[i] * h[i]); g.a[i] += dh; for (let j = 0; j < IN; j++) g.A[i * IN + j] += dh * x[j] } g.b[0] += dz[0]; g.b[1] += dz[1] }
  const ex = []; let loss = 0
  for (let n = 0; n < BATCH; n++) {
    const i = (net.r() * N) | 0, x = M.feats[i], y = M.feats[i + H], cx = enc(w, x), cy = enc(w, y)
    const e = [0, 1].map((k) => w.P[k * 2] * cx.z[0] + w.P[k * 2 + 1] * cx.z[1] + w.p[k] - cy.z[k])
    loss += (e[0] ** 2 + e[1] ** 2) / BATCH
    const d = e.map((q) => (2 * q) / BATCH)
    for (const k of [0, 1]) { g.P[k * 2] += d[k] * cx.z[0]; g.P[k * 2 + 1] += d[k] * cx.z[1]; g.p[k] += d[k] }
    ex.push({ x, y, cx, cy, dx: [d[0] * w.P[0] + d[1] * w.P[2], d[0] * w.P[1] + d[1] * w.P[3]], dy: [-d[0], -d[1]] })
  }
  if (reg) { // SIGReg: along random directions, match the characteristic function of a standard normal
    const DIRS = 6, LAM = 6
    for (let q = 0; q < DIRS; q++) {
      const th = net.r() * Math.PI, u = [Math.cos(th), Math.sin(th)], s = ex.map((o) => o.cx.z[0] * u[0] + o.cx.z[1] * u[1])
      for (let t = 0.4; t <= 3.01; t += 0.4) {
        let C = 0, S = 0; for (const a of s) { C += Math.cos(t * a); S += Math.sin(t * a) } C /= BATCH; S /= BATCH
        const gg = Math.exp((-t * t) / 2), wt = gg * 0.4 * (LAM / DIRS)
        ex.forEach((o, n) => { const d = (2 * wt * t * (-(C - gg) * Math.sin(t * s[n]) + S * Math.cos(t * s[n]))) / BATCH; o.dx[0] += d * u[0]; o.dx[1] += d * u[1] })
      }
    }
  }
  for (const o of ex) { back(o.x, o.cx.h, o.dx); back(o.y, o.cy.h, o.dy) }
  net.t++
  for (const k in SIZES) for (let i = 0; i < SIZES[k]; i++) { net.m[k][i] = 0.9 * net.m[k][i] + 0.1 * g[k][i]; net.v[k][i] = 0.999 * net.v[k][i] + 0.001 * g[k][i] ** 2; w[k][i] -= (0.006 * (net.m[k][i] / (1 - 0.9 ** net.t))) / (Math.sqrt(net.v[k][i] / (1 - 0.999 ** net.t)) + 1e-8) }
  net.loss = net.loss ? net.loss * 0.95 + loss * 0.05 : loss
}
const mix = (q) => { const a = [120, 156, 205], b = [226, 196, 150], c = [205, 105, 90], [p, r, t] = q < 0.5 ? [a, b, q * 2] : [b, c, q * 2 - 1]; return `rgb(${p.map((v, i) => Math.round(v + (r[i] - v) * t))})` }
const SHOW = Array.from({ length: 420 }, (_, i) => Math.floor((i * N) / 420)), COL = SHOW.map((i) => mix(Math.min(1, Math.max(0, (M.fut[i] - 0.4) / 1.9))))

export default function Jepa() {
  const net = useRef(null)
  const [reg, setReg] = useState(true), [day, setDay] = useState(430)
  const [read, setRead] = useState({ t: 0, spread: 1, loss: 0 })
  const beat = useRef(0)

  const cloud = useCanvas((c, w, h, dt) => {
    const n = (net.current ??= fresh())
    for (let i = 0; i < (calm() ? 1 : 3); i++) if (n.t < 6000 || !reg) step(n, reg)
    const S = Math.min(w, h) / 6.4, X = (z) => w / 2 + z[0] * S, Y = (z) => h / 2 - z[1] * S
    c.fillStyle = '#FCF6F0'; c.fillRect(0, 0, w, h)
    c.strokeStyle = 'rgba(38,36,58,.12)'; for (const r of [1, 2, 3]) { c.beginPath(); c.arc(w / 2, h / 2, r * S, 0, 7); c.stroke() }
    const zs = SHOW.map((i) => enc(n.w, M.feats[i]).z)
    zs.forEach((z, i) => { c.fillStyle = COL[i]; c.globalAlpha = 0.8; c.beginPath(); c.arc(X(z), Y(z), 4, 0, 7); c.fill() }); c.globalAlpha = 1
    const i = day, z = enc(n.w, M.feats[i]).z, y = enc(n.w, M.feats[i + H]).z, p = [0, 1].map((k) => n.w.P[k * 2] * z[0] + n.w.P[k * 2 + 1] * z[1] + n.w.p[k])
    c.lineWidth = 2.5; c.strokeStyle = '#26243A'; c.beginPath(); c.moveTo(X(z), Y(z)); c.lineTo(X(p), Y(p)); c.stroke()
    const dot = (q, f, r) => { c.beginPath(); c.arc(X(q), Y(q), r, 0, 7); c.fillStyle = f; c.fill(); c.stroke() }
    dot(z, '#6483BD', 8); dot(y, '#8DB398', 9); c.setLineDash([4, 4]); c.beginPath(); c.arc(X(p), Y(p), 15, 0, 7); c.stroke(); c.setLineDash([])
    beat.current += dt
    if (beat.current > 0.25) { beat.current = 0; setRead({ t: n.t, loss: n.loss, spread: Math.min(std(zs.map((q) => q[0])), std(zs.map((q) => q[1]))) }) }
  })
  const line = useCanvas((c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h)
    const a = Math.max(0, day - 60), b = Math.min(LEN, a + 330), s = M.price.slice(a, b), lo = Math.min(...s), hi = Math.max(...s)
    const X = (i) => ((i - a) / (b - a)) * w, Y = (v) => h - 24 - ((v - lo) / (hi - lo)) * (h - 60)
    c.fillStyle = 'rgba(100,131,189,.16)'; c.fillRect(X(day), 0, X(day + WIN) - X(day), h); c.fillStyle = 'rgba(141,179,152,.35)'; c.fillRect(X(day + WIN), 0, X(day + WIN + H) - X(day + WIN), h)
    c.lineWidth = 2.5; c.lineJoin = 'round'
    for (let i = a + 1; i < b; i++) { const v = M.fut[Math.min(M.fut.length - 1, Math.max(0, i - WIN))]; c.strokeStyle = i < WIN ? '#26243A' : v > 1.25 ? '#CF7B6D' : '#26243A'; c.beginPath(); c.moveTo(X(i - 1), Y(M.price[i - 1])); c.lineTo(X(i), Y(M.price[i])); c.stroke() }
    c.fillStyle = '#26243A'; c.font = '600 13px "Instrument Sans", sans-serif'; c.fillText('reads 60 days', X(day) + 4, 17); c.fillText('predicts', X(day + WIN) + 4, 33)
  })
  const collapsed = read.t > 60 && read.spread < 0.12
  return (
    <div className="stage jp">
      <canvas ref={cloud} className="cloud" role="img" aria-label={`Embedding cloud, ${collapsed ? 'collapsed to a point' : 'spread out'}`} />
      <div className="jside">
        <button className="toggle" role="switch" aria-checked={reg} onClick={() => setReg(!reg)}><i />SIGReg {reg ? 'on' : 'off'}</button>
        <dl><div><dt>Prediction error</dt><dd>{read.loss < 0.001 ? '0.000' : read.loss.toFixed(3)}</dd></div><div><dt>Spread of the cloud</dt><dd className={collapsed ? 'bad' : ''}>{read.spread.toFixed(2)}</dd></div><div><dt>Training steps</dt><dd>{read.t.toLocaleString('en')}</dd></div></dl>
        <p aria-live="polite">{collapsed ? 'Collapsed. The error looks perfect because every day now gets the same answer. It has learned nothing.' : reg ? 'Each dot is a 60-day window. Colour shows how rough the next 20 days were, from blue for calm to red for stormy.' : 'No SIGReg. Watch the cloud shrink as the model finds the shortcut.'}</p>
        <button className="btn" onClick={() => { net.current = fresh() }}>Start training again</button>
      </div>
      <div className="series"><canvas ref={line} role="img" aria-label="Invented price series with the 60-day window and the 20 days after it" />
        <label>Move the window<input type="range" min="0" max={N - 1} value={day} onChange={(e) => setDay(+e.target.value)} /></label>
        <ul className="key"><li><i style={{ background: '#6483BD' }} />this window</li><li><i className="ring" />where it predicts the future lands</li><li><i style={{ background: '#8DB398' }} />where it really lands</li></ul></div>
    </div>
  )
}
