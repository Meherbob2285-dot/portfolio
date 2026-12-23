import { useEffect, useMemo, useRef, useState } from 'react'

const TAIL = [['MARK'], ['BINUNICODE', "'layer1.weight'"], ['BINGET', '3'], ['BINPERSID'], ['TUPLE'], ['SETITEMS'], ['STOP']]
const HEAD = [['PROTO', '2'], ['EMPTY_DICT'], ['BINPUT', '0'], ['BINUNICODE', "'conv1.weight'"], ['GLOBAL', 'torch FloatStorage'], ['BINPUT', '3']]
const evil = (g) => [...HEAD, ['GLOBAL', g, 1], ['BINUNICODE', "'(argument hidden)'", 1], ['TUPLE1', '', 1], ['REDUCE', '', 1], ['POP', '', 1], ...TAIL]
const FILES = [
  { n: 'resnet_clean.pkl', ops: [...HEAD, ...TAIL] },
  { n: 'bert_tiny.pkl', ns: 'builtins eval', known: true, ops: evil('builtins eval') },
  { n: 'chat_model.pkl', ns: 'os system', known: true, ops: evil('os system') },
  { n: 'sd_lora.pkl', ns: 'execute both', ops: evil('execute both') },
  { n: 'whisper_ft.pkl', ns: 'raft run', ops: evil('raft run') },
]

export default function Pickle() {
  const [f, setF] = useState(3), [at, setAt] = useState(-1), [cut, setCut] = useState(false), [run, setRun] = useState(true)
  const file = FILES[f], ops = useMemo(() => (cut ? file.ops.filter((o) => !o[2]) : file.ops), [file, cut])
  const list = useRef(null)
  useEffect(() => { if (!run || at >= ops.length) return; const t = setTimeout(() => setAt(at + 1), 320); return () => clearTimeout(t) }, [run, at, ops])
  useEffect(() => { const l = list.current, el = l?.children[Math.min(at, ops.length - 1)]; if (el) l.scrollTop = el.offsetTop - l.clientHeight / 2 + 20 }, [at, ops])
  const open = (i) => { setF(i); setCut(false); setAt(-1); setRun(true) }
  const done = at >= ops.length, bad = !!file.ns && !cut
  return (
    <div className="stage pk">
      <div className="jars" role="group" aria-label="Files">{FILES.map((x, i) => (
        <button key={x.n} aria-pressed={f === i} onClick={() => open(i)}>
          {x.n}
        </button>))}</div>
      <ol className="ops" ref={list} aria-label="Instructions in this file" tabIndex={0}>{ops.map((o, i) => <li key={`${cut}${i}`} className={`${i === at ? 'now' : ''} ${i < at ? 'read' : ''} ${o[2] && i < at ? 'evil' : ''}`}><b>{o[0]}</b><span>{o[1]}</span></li>)}</ol>
      <div className="scan">
        <div className={`v ${done ? (bad && file.known ? 'no' : 'ok') : ''}`}><h3>List-based scanner</h3><p>{!done ? 'Reading…' : bad && file.known ? `Blocked. “${file.ns.replace(' ', '.')}” is on the list.` : bad ? `Let it through. “${file.ns.replace(' ', '.')}” isn’t on the list.` : 'No known bad names.'}</p></div>
        <div className={`v ${done ? (bad ? 'no' : 'ok') : ''}`}><h3>PickleForensics</h3><p>{!done ? 'Reading…' : bad ? `Malicious. It imports “${file.ns.replace(' ', '.')}”, which model files never need, then REDUCE calls it the moment you load the file.` : cut ? 'Clean. The payload is gone and the weights are still there.' : 'Clean. It only imports what a model needs.'}</p></div>
        <p className="btns">{done && bad && <button className="btn" onClick={() => { setCut(true); setAt(-1) }}>Cut it out</button>}{done && !bad && <button className="btn line" onClick={() => open((f + 1) % FILES.length)}>Try another file</button>}{!done && <button className="btn line" onClick={() => setRun(!run)}>{run ? 'Pause' : 'Keep reading'}</button>}</p>
      </div>
    </div>
  )
}
