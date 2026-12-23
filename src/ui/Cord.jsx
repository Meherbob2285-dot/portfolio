import { useEffect, useRef, useState } from 'react'
import { still } from './flow'

const LONG = 116, FAR = 34 // resting length, and how far to pull before the light changes

// A light pull. Drag it down or click it to switch between light and dark.
export default function Cord() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const btn = useRef(null), s = useRef({ x: 0, y: 0, vx: 0, vy: 0, drag: null, raf: 0, moved: false })

  const draw = () => {
    const { x, y } = s.current, b = btn.current; if (!b) return
    const len = Math.hypot(x, LONG + y), a = Math.atan2(-x, LONG + y)
    b.style.transform = `rotate(${a}rad)`; b.style.setProperty('--len', `${len}px`)
  }
  const swing = () => {
    const q = s.current; cancelAnimationFrame(q.raf)
    const step = () => {
      if (q.drag) return
      q.vx = (q.vx - q.x * 0.045) * 0.955; q.vy = (q.vy - q.y * 0.2) * 0.76; q.x += q.vx; q.y += q.vy
      draw()
      if (Math.abs(q.x) + Math.abs(q.y) + Math.abs(q.vx) + Math.abs(q.vy) > 0.08) q.raf = requestAnimationFrame(step)
      else { q.x = q.y = q.vx = q.vy = 0; draw() }
    }
    q.raf = requestAnimationFrame(step)
  }
  const flip = () => {
    const next = !dark, r = btn.current.getBoundingClientRect(), root = document.documentElement
    const paint = () => { root.dataset.theme = next ? 'dark' : 'light'; try { localStorage.setItem('theme', next ? 'dark' : 'light') } catch { /* private mode */ } }
    setDark(next)
    if (!document.startViewTransition || still()) { paint(); return }
    // the new light spreads out from the pull
    const x = r.left + r.width / 2, y = Math.min(r.bottom, 160), far = Math.hypot(Math.max(x, innerWidth - x), innerHeight - y) + 60
    root.classList.add('lighting')
    const t = document.startViewTransition(paint)
    t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.5,.05,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {})
    t.finished.finally(() => root.classList.remove('lighting'))
  }
  const down = (e) => { const q = s.current; cancelAnimationFrame(q.raf); q.drag = [e.clientX - q.x, e.clientY - q.y]; q.moved = false; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { const q = s.current; if (!q.drag) return; q.x = Math.max(-90, Math.min(24, (e.clientX - q.drag[0]) * 0.8)); q.y = Math.max(-10, Math.min(74, (e.clientY - q.drag[1]) * 0.75)); if (Math.hypot(q.x, q.y) > 5) q.moved = true; draw() }
  const up = () => { const q = s.current; if (!q.drag) return; q.drag = null; if (q.moved && q.y > FAR) flip(); swing() }
  const click = () => { const q = s.current; if (q.moved) { q.moved = false; return } if (!still()) { q.y = 30; q.vx = -1.6; swing() } flip() }

  // On phones the pull tucks away while reading down the page.
  useEffect(() => {
    let was = scrollY
    const f = () => { const d = scrollY - was; if (Math.abs(d) > 6) { btn.current?.classList.toggle('tuck', d > 0 && scrollY > 80); was = scrollY } }
    addEventListener('scroll', f, { passive: true }); const c = s.current
    return () => { removeEventListener('scroll', f); cancelAnimationFrame(c.raf) }
  }, [])

  return (
    <div className="cordbox"><button ref={btn} className="cord" role="switch" aria-checked={dark} aria-label="Dark mode" title="Pull for the light" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={click}>
      <span className="chain" /><span className="bob" />
    </button></div>
  )
}
