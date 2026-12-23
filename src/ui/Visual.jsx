// One quiet drawing per project, in that project's own deep tone.
// --w runs from 0 to 1 as the panel opens, so each drawing builds itself with the scroll.
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
const Draw = (p) => <path pathLength="1" className="draw" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p} />

function KidShield() {
  return <g>{Array.from({ length: 140 }, (_, i) => {
    const x = i % 14, y = (i / 14) | 0, d = Math.hypot(x - 8.2, (y - 4.4) * 1.1), e = Math.hypot(x - 3, y - 7.5)
    const o = Math.min(1, Math.exp(-(d * d) / 9) + 0.45 * Math.exp(-(e * e) / 5))
    return <rect key={i} x={26 + x * 25} y={36 + y * 25} width="21" height="21" rx="5" fill="currentColor" style={{ opacity: `calc(.07 + ${o.toFixed(2)} * .85 * var(--w, 1))` }} />
  })}</g>
}
function Jepa() {
  const r = rnd(77), pts = Array.from({ length: 150 }, () => { const a = r() * 6.283, d = 52 + (r() + r() + r() - 1.5) * 52; return [200 + Math.cos(a) * d * 1.25, 160 + Math.sin(a) * d, a] })
  return <g>
    {[52, 96, 140].map((q) => <circle key={q} cx="200" cy="160" r={q} fill="none" stroke="currentColor" opacity=".22" />)}
    {pts.map(([x, y, a], i) => <circle key={i} r={2.6 + (i % 3)} fill="currentColor" style={{ opacity: 0.25 + 0.5 * Math.abs(Math.sin(a / 2)), transform: `translate(calc(200px + ${(x - 200).toFixed(1)}px * var(--w, 1)), calc(160px + ${(y - 160).toFixed(1)}px * var(--w, 1)))` }} />)}
    <Draw d="M142 214C186 246 262 232 282 176" strokeWidth="2.5" /><circle cx="142" cy="214" r="8" fill="currentColor" /><circle cx="284" cy="168" r="13" fill="#fff" stroke="currentColor" strokeWidth="2.5" strokeDasharray="4 4" />
  </g>
}
function ShelfieArt() {
  const H = [[62, 48, 62, 0, 48, 62, 54], [54, 54, 66, 66, 0, 0, 54], [66, 50, 50, 58, 58, 66, 66]]
  return <g>{H.map((row, r) => <g key={r}>
    <Draw d={`M24 ${106 + r * 92}H376`} strokeWidth="3" />
    {row.map((h, c) => h ? <rect key={c} x={32 + c * 49} y={104 + r * 92 - h} width="38" height={h} rx="7" fill="currentColor" opacity={0.22 + ((r * 3 + c * 5) % 4) * 0.14} />
      : <rect key={c} className="fade" x={31 + c * 49} y={44 + r * 92} width="40" height="58" rx="7" fill="#fff" fillOpacity=".5" stroke="currentColor" strokeWidth="2" strokeDasharray="5 5" />)}
  </g>)}</g>
}
function Pickle() {
  const W = [[70, 0], [118, 0], [58, 40], [92, 130], [64, 96], [110, 60], [80, 0], [126, 44], [54, 0]]
  return <g>{W.map(([a, b], i) => { const hot = i > 2 && i < 6
    return <g key={i} style={hot ? { transform: 'translateX(calc(46px * var(--w, 1)))' } : undefined} opacity={hot ? 1 : 0.32}>
      <rect x="40" y={26 + i * 31} width={a} height="14" rx="7" fill="currentColor" />{b > 0 && <rect x={52 + a} y={26 + i * 31} width={b} height="14" rx="7" fill="currentColor" opacity=".55" />}</g> })}
    <g className="fade"><rect x="70" y="107" width="286" height="100" rx="14" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" /></g></g>
}
function Match() {
  const r = rnd(9), P = [[92, 212], [176, 96], [306, 132], [252, 236]]
  return <g>{Array.from({ length: 170 }, (_, i) => <circle key={i} cx={24 + r() * 352} cy={24 + r() * 272} r={1.4 + r() * 2.2} fill="currentColor" opacity={0.18 + r() * 0.3} />)}
    <Draw d="M92 212C96 130 130 100 176 96" /><Draw d="M92 212C150 90 260 70 306 132" /><Draw d="M92 212C140 270 200 268 252 236" />
    {P.map(([x, y], i) => <g key={i}>{i > 0 && <circle className="fade" cx={x} cy={y} r={30 - i * 5} fill="currentColor" fillOpacity=".16" />}<circle cx={x} cy={y} r={i ? 8 : 5} fill={i ? 'currentColor' : '#fff'} stroke="currentColor" strokeWidth="2.5" /></g>)}</g>
}
function Air() {
  return <g transform="translate(200 160)">{Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * 360, l = 16 + 34 * Math.abs(Math.sin(i * 0.131) * Math.cos(i * 0.33 + 1)) + 12 * Math.abs(Math.sin(i * 0.9))
    return <rect key={i} x="-1.6" y="78" width="3.2" height={l} rx="1.6" fill="currentColor" opacity={0.35 + (l - 16) / 70} style={{ transform: `rotate(${a}deg) scaleY(calc(.25 + .75 * var(--w, 1)))`, transformOrigin: '0 0', transformBox: 'view-box' }} /> })}
    <circle r="66" fill="#fff" fillOpacity=".55" /><g fill="none" stroke="currentColor" opacity=".5"><circle r="66" /><ellipse rx="26" ry="66" /><ellipse rx="52" ry="66" /><path d="M-66 0H66M-57-33H57M-57 33H57" /></g></g>
}
function Parcel() {
  return <g><g fill="currentColor"><path d="M200 92l86 42-86 44-86-44z" opacity=".2" /><path d="M114 134l86 44v94l-86-44z" opacity=".42" /><path d="M286 134l-86 44v94l86-44z" opacity=".3" /></g>
    <Draw d="M200 92l86 42v94l-86 44-86-44v-94zM114 134l86 44 86-44M200 178v94" /><Draw d="M157 113l86 43v30" />
    <g strokeWidth="3"><Draw d="M84 98V66h32M284 66h32v32M316 266v32h-32M116 298H84v-32" strokeWidth="3.5" /></g><circle className="fade" cx="332" cy="50" r="9" fill="currentColor" /></g>
}
function Ascenda() {
  return <g style={{ fontFamily: 'Instrument Sans, sans-serif', fontWeight: 600 }} fill="currentColor">
    <rect x="30" y="58" width="340" height="66" rx="33" opacity=".14" /><text x="60" y="101" fontSize="30" opacity=".6">signapore</text><Draw d="M86 112q16 14 34 0" strokeWidth="2.5" />
    <g className="fade"><rect x="30" y="140" width="340" height="66" rx="33" /><text x="60" y="183" fontSize="30" fill="var(--c)">Singapore</text><path d="M318 173l9 9 17-18" fill="none" stroke="var(--c)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></g>
    {[0, 1].map((i) => <rect key={i} x="30" y={222 + i * 34} width={280 - i * 70} height="20" rx="10" opacity={0.24 - i * 0.08} />)}</g>
}
function Twins() {
  const L = [[40, 0], [84, 0], [128, 0], [192, 1], [236, 1], [280, 1]]
  return <g>{L.map(([y, k]) => <rect key={y} x="28" y={y - 14} width={k ? 74 : 62} height="28" rx="14" fill="currentColor" opacity={k ? 0.34 : 0.9} />)}
    <Draw d="M96 40H152V84H96" strokeWidth="3" /><Draw d="M152 62H186V128H96" strokeWidth="3" /><Draw d="M108 236H268V280H108" /><Draw d="M108 192H298V258H268" /><Draw d="M186 95H352V225H298" /></g>
}
const ART = { kidshield: KidShield, jepa: Jepa, shelfie: ShelfieArt, pickleforensics: Pickle, matchandgo: Match, airlab: Air, parceleye: Parcel, ascenda: Ascenda, codetwins: Twins }
export default function Visual({ id }) { const A = ART[id]; return <svg className="visual" viewBox="0 0 400 320" aria-hidden="true"><A /></svg> }
