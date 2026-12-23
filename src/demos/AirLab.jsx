import { useEffect, useRef, useState } from 'react'
import land from '../land.json'
import useCanvas from './useCanvas'

const R = Math.PI / 180
const inside = (x, y) => { let k = false; for (const r of land) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k }
let DOTS = null
const dots = () => { if (DOTS) return DOTS; DOTS = []; for (let lat = -84; lat <= 84; lat += 2.7) { const n = Math.round(125 * Math.cos(lat * R)); for (let i = 0; i < n; i++) { const lon = -180 + (360 * (i + (Math.round(lat) % 2 ? 0.5 : 0))) / n; const l = inside(lon, lat) || inside(lon + 360, lat) || inside(lon - 360, lat); if (l || i % 2 === 0) DOTS.push([lat, lon, l]) } } return DOTS }

// Invented sources: [lat, lon, strength, width, local hour of the peak, daily swing]
const SRC = [[31, 116, 13, 15, 7, 0.45], [26, 80, 10, 12, 8, 0.5], [40, -82, 9, 13, 8, 0.4], [50, 9, 8, 11, 8, 0.4], [35, -118, 6, 7, 7, 0.7], [1, 103, 6, 6, 9, 0.7], [-5, -61, 9, 13, 5, 1.6], [0, 22, 8, 12, 5, 1.5], [60, 95, 5, 16, 5, 1], [-26, 28, 5, 7, 8, 0.6], [30, 32, 5, 7, 8, 0.5], [-23, -46, 5, 7, 8, 0.6], [35, 138, 6, 6, 8, 0.6]]
function co2(lat, lon, t) {
  let v = 420 + lat * 0.045
  for (const [a, o, s, w, pk, sw] of SRC) {
    let dx = lon - o - 7 * Math.sin((t / 24) * 6.283 + a); dx = ((dx + 540) % 360) - 180
    const d = ((dx * Math.cos(lat * R)) ** 2 * 0.55 + (lat - a) ** 2) / (w * w)
    if (d < 6) v += s * Math.exp(-d) * (1 + sw * Math.cos(((t + lon / 15 - pk) / 24) * 6.283))
  }
  return v + 1.6 * Math.sin((lon + t * 5) * R * 3 + lat * 0.09)
}
const RAMP = [[176, 203, 214], [140, 186, 203], [150, 170, 214], [190, 160, 205], [220, 150, 160], [205, 105, 95]]
const col = (v) => { const q = Math.min(0.999, Math.max(0, (v - 416) / 20)) * 5, i = q | 0, f = q - i; return `rgb(${RAMP[i].map((a, k) => (a + (RAMP[i + 1][k] - a) * f) | 0)})` }
const PLACES = { Singapore: [1.3, 103.8], Delhi: [28.6, 77.2], 'Los Angeles': [34, -118.2], 'The Amazon': [-5, -61], 'Mid-Pacific': [0, -150] }
const SCALE = [0, 2, 4, 7, 9]

export default function AirLab() {
  const [pin, setPin] = useState({ name: 'Singapore', at: PLACES.Singapore })
  const [play, setPlay] = useState(false), [read, setRead] = useState({ bpm: 90, v: 420, dir: 0 })
  const S = useRef({ t: 6, lon: 90, lat: 12, aim: null, drag: null, moved: 0, beat: 0, k: 0, pulse: 0, ui: 0 })
  const audio = useRef(null)

  const goTo = (name) => { setPin({ name, at: PLACES[name] }); S.current.aim = [PLACES[name][0] * 0.7, PLACES[name][1]] }
  const note = (step, pan, loud) => {
    const a = audio.current; if (!a) return
    const f = 220 * 2 ** ((SCALE[((step % 5) + 5) % 5] + 12 * Math.floor(step / 5)) / 12), t = a.ctx.currentTime
    const g = a.ctx.createGain(), p = a.ctx.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(a.out)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + 1.3)
    ;[[1, 1], [2, 0.42], [3, 0.16], [4.02, 0.08]].forEach(([m, v]) => { const o = a.ctx.createOscillator(), og = a.ctx.createGain(); o.frequency.value = f * m; og.gain.setValueAtTime(v, t); og.gain.exponentialRampToValueAtTime(0.001, t + 1.3 / m); o.connect(og).connect(g); o.start(t); o.stop(t + 1.4) })
  }
  const toggle = () => {
    if (!play) {
      if (!audio.current) { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(), out = ctx.createDynamicsCompressor(), g = ctx.createGain(); g.gain.value = 0.5; out.connect(g).connect(ctx.destination); audio.current = { ctx, out } } catch { /* no audio here, the picture still runs */ } }
      audio.current?.ctx.resume?.()
    }
    setPlay(!play)
  }
  useEffect(() => () => { audio.current?.ctx.close?.(); audio.current = null }, [])

  const globe = useCanvas((c, w, h, dt) => {
    const s = S.current, r = Math.min(w, h) * 0.45, cx = w / 2, cy = h / 2
    if (play) s.t += dt * 1.5
    if (s.aim) { const d = ((s.aim[1] - s.lon + 540) % 360) - 180; s.lon += d * 0.09; s.lat += (s.aim[0] - s.lat) * 0.09; if (Math.abs(d) < 0.3) s.aim = null }
    const [pa, po] = pin.at, v = co2(pa, po, s.t), rate = (co2(pa, po, s.t + 0.5) - co2(pa, po, s.t - 0.5))
    const q = Math.max(-1, Math.min(1, rate / 1.4)), bpm = q >= 0 ? 90 + q * 170 : 90 + q * 60
    if (play) { s.beat += (dt * bpm) / 60; if (s.beat >= 1) { s.beat %= 1; s.k++; s.pulse = 1; note(Math.round((v - 418) / 2) + [0, 2, 1, 4][s.k % 4], Math.sin(s.t * 0.6) * 0.6, 0.3) } }
    s.pulse *= 0.93; s.ui += dt; if (s.ui > 0.15) { s.ui = 0; setRead({ bpm: Math.round(bpm), v, dir: q }) }

    c.fillStyle = '#E8F1F4'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#F8FBFC'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.strokeStyle = '#C5DBE8'; c.lineWidth = 2; c.stroke()
    const sl = Math.sin(s.lat * R), cl = Math.cos(s.lat * R)
    const proj = (lat, lon) => { const a = lat * R, o = (lon - s.lon) * R, ca = Math.cos(a), sa = Math.sin(a), co = Math.cos(o); return [cx + r * ca * Math.sin(o), cy - r * (cl * sa - sl * ca * co), sl * sa + cl * ca * co] }
    const k = r / 210
    for (const [lat, lon, l] of dots()) { const p = proj(lat, lon); if (p[2] < 0.04) continue; const val = co2(lat, lon, s.t); if (!l && val < 424) continue; c.fillStyle = col(val); c.globalAlpha = (l ? 1 : 0.5) * Math.min(1, p[2] * 3); const z = (l ? 3 : 1.9) * k * (0.6 + p[2] * 0.5); c.beginPath(); c.arc(p[0], p[1], z, 0, 7); c.fill() }
    c.globalAlpha = 1
    const p = proj(pa, po)
    if (p[2] > 0) { c.strokeStyle = '#26243A'; c.lineWidth = 3; c.beginPath(); c.arc(p[0], p[1], 9 + (1 - s.pulse) * 16 * (play ? 1 : 0), 0, 7); c.globalAlpha = play ? s.pulse : 0; c.stroke(); c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], 8, 0, 7); c.fill(); c.fillStyle = '#CF7B6D'; c.beginPath(); c.arc(p[0], p[1], 5, 0, 7); c.fill() }
    s.geo = { cx, cy, r }
  })
  const chart = useCanvas((c, w, h) => {
    const s = S.current, [a, o] = pin.at, t0 = s.t - 12, pts = Array.from({ length: 97 }, (_, i) => co2(a, o, t0 + i / 4)), lo = Math.min(...pts), hi = Math.max(...pts), sp = Math.max(4, hi - lo)
    c.clearRect(0, 0, w, h); c.lineWidth = 4; c.lineCap = 'round'
    const X = (i) => (i / 96) * w, Y = (v) => h - 10 - ((v - lo) / sp) * (h - 22)
    for (let i = 1; i < 97; i++) { c.strokeStyle = pts[i] > pts[i - 1] ? '#CF7B6D' : '#6483BD'; c.globalAlpha = i <= 48 ? 1 : 0.35; c.beginPath(); c.moveTo(X(i - 1), Y(pts[i - 1])); c.lineTo(X(i), Y(pts[i])); c.stroke() }
    c.globalAlpha = 1; c.fillStyle = '#26243A'; c.beginPath(); c.arc(X(48), Y(pts[48]), 6, 0, 7); c.fill()
  })
  const at = (e) => { const b = e.currentTarget.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  const down = (e) => { S.current.drag = at(e); S.current.moved = 0; S.current.aim = null; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { const s = S.current; if (!s.drag) return; const [x, y] = at(e), dx = x - s.drag[0], dy = y - s.drag[1]; s.moved += Math.abs(dx) + Math.abs(dy); s.lon -= dx * 0.35; s.lat = Math.max(-75, Math.min(75, s.lat + dy * 0.35)); s.drag = [x, y] }
  const up = (e) => {
    const s = S.current; if (!s.drag) return; const [x, y] = at(e); s.drag = null; if (s.moved > 6 || !s.geo) return
    const X = (x - s.geo.cx) / s.geo.r, Y = -(y - s.geo.cy) / s.geo.r, rr = X * X + Y * Y; if (rr > 1) return
    const Z = Math.sqrt(1 - rr), sl = Math.sin(s.lat * R), cl = Math.cos(s.lat * R), lat = Math.asin(Y * cl + Z * sl) / R, lon = ((s.lon + Math.atan2(X, Z * cl - Y * sl) / R + 540) % 360) - 180
    setPin({ name: `${Math.abs(lat).toFixed(0)}°${lat < 0 ? 'S' : 'N'}, ${Math.abs(lon).toFixed(0)}°${lon < 0 ? 'W' : 'E'}`, at: [lat, lon] })
  }
  return (
    <div className="stage al">
      <canvas ref={globe} className="globe" role="img" aria-label="Globe coloured by carbon dioxide. Drag to turn it, click to drop a pin, or use the place buttons." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { S.current.drag = null }} />
      <div className="aside">
        <h3>{pin.name}</h3>
        <p className="bpm"><b>{read.bpm}</b> beats a minute</p>
        <p>{read.dir > 0.12 ? 'CO₂ is rising, so the piano hurries.' : read.dir < -0.12 ? 'CO₂ is falling, so the piano slows.' : 'CO₂ is steady, so the piano strolls.'}</p>
        <canvas ref={chart} className="spark" role="img" aria-label="Carbon dioxide at this place over 24 hours" />
        <button className="btn" onClick={toggle} aria-pressed={play}>{play ? 'Pause' : 'Play the air'}</button>
        <div className="places">{Object.keys(PLACES).map((n) => <button key={n} aria-pressed={pin.name === n} onClick={() => goTo(n)}>{n}</button>)}</div>
      </div>
    </div>
  )
}
