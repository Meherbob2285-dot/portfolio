import { useEffect } from 'react'
import { clamp } from './flow'

// At the end of a project the page stops. A fresh, firm pull past the end opens the next one.
const WHEEL = 480, TOUCH = 130 // how far to pull, in pixels, with a wheel or trackpad and with a finger
const CALM = 2600 // the longest the new page waits for old trackpad momentum to fade
const REST = 130 // a pause this long (ms) means the earlier scroll has run out
let calmUntil = 0 // after moving on, leftover trackpad momentum must not scroll the new page

export function usePullOn(ref, open) {
  useEffect(() => {
    let sum = 0, armed = false, last = 0, lastSize = 0, back = 0, start = null, done = false
    const atEnd = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    const show = (v, live) => { const el = ref.current; if (!el) return; el.style.setProperty('--pull', clamp(v).toFixed(3)); el.classList.toggle('pulling', live) }
    const release = () => { sum = 0; show(0, false) }
    const go = () => { if (done) return; done = true; clearTimeout(back); show(1, true); calmUntil = performance.now() + CALM; open() }

    const wheel = (e) => {
      const now = performance.now(), gap = now - last, size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 32 : 1), harder = size > lastSize * 1.7 + 14
      last = now; lastSize = size
      if (now < calmUntil) { if (CALM - (calmUntil - now) > 350 && (gap > REST || harder)) calmUntil = 0; else { e.preventDefault(); return } }
      if (e.ctrlKey || done) return
      if (!atEnd()) { armed = false; if (sum) release(); return }
      if (!armed) { if (e.deltaY > 0 && (gap > REST || harder)) armed = true; else return }
      sum = Math.max(0, sum + Math.sign(e.deltaY) * Math.min(size, 90))
      show(sum / WHEEL, true); clearTimeout(back)
      if (sum >= WHEEL) go(); else back = setTimeout(release, 260)
    }
    const down = (e) => { start = e.touches.length === 1 && atEnd() ? e.touches[0].clientY : null }
    const move = (e) => { if (start === null || done) return; sum = Math.max(0, start - e.touches[0].clientY); show(sum / TOUCH, true) }
    const up = () => { if (start === null || done) return; start = null; if (sum >= TOUCH) go(); else release() }

    addEventListener('wheel', wheel, { passive: false }); addEventListener('touchstart', down, { passive: true }); addEventListener('touchmove', move, { passive: true }); addEventListener('touchend', up); addEventListener('touchcancel', release)
    return () => { clearTimeout(back); removeEventListener('wheel', wheel); removeEventListener('touchstart', down); removeEventListener('touchmove', move); removeEventListener('touchend', up); removeEventListener('touchcancel', release) }
  }, [ref, open])
}
