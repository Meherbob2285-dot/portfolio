import { useMemo, useState } from 'react'

const S0 = [
  { n: 'AI 1', ai: true, c: 'def calculate_average(numbers):\n    if not numbers:\n        return 0\n    total = sum(numbers)\n    return total / len(numbers)' },
  { n: 'AI 2', ai: true, c: 'def calculate_average(numbers):\n    if len(numbers) == 0:\n        return 0\n    total = sum(numbers)\n    count = len(numbers)\n    return total / count' },
  { n: 'AI 3', ai: true, c: 'def average(numbers):\n    if not numbers:\n        return 0\n    return sum(numbers) / len(numbers)' },
  { n: 'Student 1', c: 'x = 0\ni = 0\nwhile i < len(marks):\n    x = x + marks[i]\n    i += 1\nprint("avg is", x / i)' },
  { n: 'Student 2', c: 'def avg(lst):\n    tot = 0.0\n    for thing in lst:\n        tot += thing\n    ans = tot / len(lst)\n    # print(ans)\n    return ans' },
  { n: 'Student 3', c: 'import statistics as st\nstuff = [4, 8, 15]\nmyMean = st.mean(stuff)\nprint(myMean)' },
]
const tok = (s) => s.match(/[A-Za-z_]\w*|\d+(?:\.\d+)?|"[^"\n]*"|'[^'\n]*'|#.*|[^\s\w]/g) || []
const grams = (t, n) => { const m = {}; for (let i = 0; i + n <= t.length; i++) { const k = t.slice(i, i + n).join('\u0001'); m[k] = (m[k] || 0) + 1 } return m }
function bleu(a, b) {
  if (!a.length || !b.length) return 0
  let l = 0
  for (let n = 1; n <= 4; n++) { const A = grams(a, n), B = grams(b, n); let hit = 0, all = 0; for (const k in A) { all += A[k]; hit += Math.min(A[k], B[k] || 0) } l += Math.log((hit + (n > 1 ? 0.5 : 0.01)) / (all + (n > 1 ? 0.5 : 0.01))) / 4 }
  return Math.exp(l) * Math.min(1, Math.exp(1 - b.length / a.length))
}
const same = (a, b) => (bleu(a, b) + bleu(b, a)) / 2

export default function CodeTwins() {
  const [s, setS] = useState(S0), [a, setA] = useState(0), [b, setB] = useState(3)
  const toks = useMemo(() => s.map((x) => tok(x.c)), [s])
  const tree = useMemo(() => {
    const D = toks.map((p, i) => toks.map((q, j) => (i === j ? 0 : 1 - same(p, q))))
    let cl = s.map((_, i) => ({ m: [i], h: 0 }))
    while (cl.length > 1) {
      let best = [9, 0, 1]
      for (let i = 0; i < cl.length; i++) for (let j = i + 1; j < cl.length; j++) { let d = 0; for (const p of cl[i].m) for (const q of cl[j].m) d += D[p][q]; d /= cl[i].m.length * cl[j].m.length; if (d < best[0]) best = [d, i, j] }
      const [h, i, j] = best, l = cl[i], r = cl[j]
      cl = [...cl.filter((_, k) => k !== i && k !== j), { m: [...l.m, ...r.m], h, l, r }]
    }
    return cl[0]
  }, [toks, s])
  const W = 640, HH = 300, X = (h) => 130 + h * (W - 160)
  const pos = Object.fromEntries(tree.m.map((k, i) => [k, 28 + i * ((HH - 50) / (s.length - 1))])), lines = []
  const walk = (n) => { if (!n.l) return pos[n.m[0]]; const y1 = walk(n.l), y2 = walk(n.r), ai = n.m.every((k) => s[k].ai), hu = n.m.every((k) => !s[k].ai); lines.push([`M${X(n.l.h)} ${y1}H${X(n.h)}V${y2}H${X(n.r.h)}`, ai ? '#CF7B6D' : hu ? '#6483BD' : '#26243A']); return (y1 + y2) / 2 }
  walk(tree)
  const pick = (k) => { if (k === a || k === b) return; setA(b); setB(k) }
  const shared = new Set(toks[a].filter((t) => toks[b].includes(t)))
  const paint = (k) => { let i = 0; const out = [], src = s[k].c; for (const t of toks[k]) { const at = src.indexOf(t, i); out.push(src.slice(i, at), shared.has(t) && /\w/.test(t) ? <mark key={at}>{t}</mark> : t); i = at + t.length } out.push(src.slice(i)); return out }
  const score = same(toks[a], toks[b])
  return (
    <div className="stage ct">
      <div className="tree">
        <svg viewBox={`0 0 ${W} ${HH + 14}`} role="group" aria-label="Family tree of the six snippets">
          {lines.map(([d, c], i) => <path key={i} d={d} fill="none" stroke={c} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />)}
          {s.map((x, k) => <g key={x.n} className={`leaf ${k === a || k === b ? 'on' : ''}`} tabIndex={0} role="button" aria-pressed={k === a || k === b} aria-label={`Compare ${x.n}`} onClick={() => pick(k)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(k))}><rect x="2" y={pos[k] - 19} width="122" height="38" rx="19" fill={x.ai ? '#CF7B6D' : '#6483BD'} /><text x="63" y={pos[k] + 6} textAnchor="middle">{x.n}</text></g>)}
          <text x="130" y={HH + 8} className="ax">almost the same</text><text x={W - 4} y={HH + 8} textAnchor="end" className="ax">nothing in common</text>
        </svg>
      </div>
      <div className="score"><b>{Math.round(score * 100)}</b><span>out of 100, by BLEU. {score > 0.45 ? 'These could be siblings.' : score > 0.15 ? 'Distant cousins.' : 'Strangers.'}</span></div>
      {[a, b].map((k) => (
        <div className="code" key={k}><p><b>{s[k].n}</b><span>{new Set(toks[k]).size} unique tokens</span></p>
          <div className="ed"><pre aria-hidden="true">{paint(k)}{'\n'}</pre><textarea aria-label={`Code for ${s[k].n}`} spellCheck="false" value={s[k].c} onChange={(e) => setS(s.map((x, j) => (j === k ? { ...x, c: e.target.value } : x)))} /></div></div>
      ))}
    </div>
  )
}
