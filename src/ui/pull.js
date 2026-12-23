import { useEffect } from 'react'
import { clamp } from './flow'
import { hold } from './hold'

// At either end of a project the page stops. A fresh pull past the bottom opens the next
// project, and a fresh pull past the top opens the one before it.
const WHEEL = 150, TOUCH = 75 // how far to pull, in pixels, with a wheel or trackpad and with a finger
const OPENING = 800 // ms the new page stays still at least, while it opens
const REST = 80 // a pause this long (ms) means the earlier scroll has run out

export function usePull(above, below, openAbove, openBelow) {
  useEffect(() => {
    let sum = 0, armed = false, last = 0, lastSpeed = 0, lastSize = 0, back = 0, start = null, came = 0, cameSize = 0, side = 0, done = false
    const edge = () => (scrollY <= 2 ? -1 : scrollY + innerHeight >= document.documentElement.scrollHeight - 6 ? 1 : 0)
    const show = (v, live) => { const el = (side < 0 ? above : below).current; if (!el) return; el.style.setProperty('--pull', clamp(v).toFixed(3)); el.classList.toggle('pulling', live) }
    const release = () => { clearTimeout(back); sum = 0; show(0, false) }
    const go = () => {
      if (done) return
      done = true; clearTimeout(back); show(1, true); hold(OPENING)
      const el = (side < 0 ? above : below).current
      if (el?.dataset.band) el.style.viewTransitionName = el.dataset.band // grows into the new page's card
      ;(side < 0 ? openAbove : openBelow)()
    }

    const wheel = (e) => {
      if (e.ctrlKey || done || !e.deltaY) return
      const now = e.timeStamp, gap = now - last, size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 32 : 1), speed = size / Math.max(gap, 8), harder = size > lastSize * 1.35 + 5 && speed > lastSpeed * 1.35 + 0.3
      const fresh = gap > 300 || (gap > REST && size >= lastSize) // a stutter in old momentum is not a new swipe
      last = now; lastSpeed = speed; lastSize = size
      const at = edge()
      if (at !== side) { if (sum) release(); armed = false; came = 0; side = at }
      if (!at) return
      const push = e.deltaY * at > 0
      if (!push && !sum) { armed = false; came = 0; return }
      if (!came) { came = now; cameSize = size }
      // a new swipe, or a push that isn't fading the way leftover momentum does
      const pushing = (now - came > 250 && harder) || (now - came > 400 && size > 8 && size > cameSize * 0.6)
      if (!armed) { if (push && (fresh || pushing)) armed = true; else return }
      sum = Math.max(0, sum + (push ? 1 : -1) * Math.min(size, 90))
      show(sum / WHEEL, true); clearTimeout(back)
      if (sum >= WHEEL) go(); else back = setTimeout(release, 900) // long enough for two or three gentle swipes to add up
    }
    const down = (e) => { start = null; if (e.touches.length !== 1 || done) return; const at = edge(); if (!at) return; if (sum) release(); side = at; start = e.touches[0].clientY }
    const move = (e) => { if (start === null || done) return; sum = Math.max(0, (start - e.touches[0].clientY) * side); if (side < 0 && scrollY > 2) sum = 0; show(sum / TOUCH, true) }
    const up = () => { if (start === null || done) return; start = null; if (sum >= TOUCH) go(); else release() }
    const cancel = () => { start = null; if (!done) release() }

    addEventListener('wheel', wheel, { passive: true }); addEventListener('touchstart', down, { passive: true }); addEventListener('touchmove', move, { passive: true }); addEventListener('touchend', up); addEventListener('touchcancel', cancel)
    return () => { clearTimeout(back); removeEventListener('wheel', wheel); removeEventListener('touchstart', down); removeEventListener('touchmove', move); removeEventListener('touchend', up); removeEventListener('touchcancel', cancel) }
  }, [above, below, openAbove, openBelow])
}
