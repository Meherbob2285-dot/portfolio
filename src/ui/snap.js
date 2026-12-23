import { useEffect } from 'react'
import { glideTo, isGliding } from './flow'

// The opening has two resting places: the portrait and the first project.
// Any scroll between them, however small, makes the whole trip.
const TRIP = 750 // ms
const REST = 80, CALM = 1800 // leftover trackpad momentum is ignored until it pauses; after this long, a real push also counts

export function useSnap(firstStop) {
  useEffect(() => {
    let from = 0, last = 0, lastSize = 0, landed = -1e9, calm = false, finger = null, timer = 0
    const go = (top) => { calm = true; landed = performance.now() + TRIP; glideTo(top, TRIP, true) }
    // Where a scroll in this direction should lead, or null to scroll as normal.
    const lead = (dir) => {
      const y = scrollY, first = firstStop()
      if (dir > 0 && y < first - 4) return first
      if (dir < 0 && y > 4 && y <= first + 4) return 0
      return null
    }

    const wheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return
      const now = performance.now(), gap = now - last, size = Math.abs(e.deltaY), harder = size > lastSize * 1.35 + 5
      last = now; lastSize = size
      if (gap > REST) from = scrollY
      if (isGliding() && calm) { e.preventDefault(); return }
      if (calm) { // just arrived: let the old swipe run out
        if ((now - landed > CALM && size > 6) || gap > REST || (now - landed > 200 && harder)) calm = false
        else { e.preventDefault(); return }
      }
      // A swipe that began further down stops at the first project before the portrait.
      const first = firstStop()
      if (e.deltaY < 0 && from > first + 4 && scrollY + e.deltaY * (e.deltaMode === 1 ? 32 : 1) <= first + 4) {
        e.preventDefault(); glideTo(first, 0); from = first; calm = true; landed = now; return
      }
      const to = lead(e.deltaY)
      if (to !== null) { e.preventDefault(); go(to) }
    }
    const down = (e) => { finger = e.touches.length === 1 ? { y: e.touches[0].clientY, x: e.touches[0].clientX, sent: false } : null }
    const move = (e) => {
      if (!finger) return
      if (finger.sent) { if (e.cancelable) e.preventDefault(); return }
      const d = finger.y - e.touches[0].clientY; if (Math.abs(d) < Math.abs(finger.x - e.touches[0].clientX) || !d) return
      const to = lead(d); if (to === null || !e.cancelable) return
      e.preventDefault()
      if (Math.abs(d) > 5) { finger.sent = true; go(to) }
    }
    const up = () => { finger = null }
    const key = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input,textarea,select,[role=button]')) return
      const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === ' ' && !e.target.closest?.('a,button') ? (e.shiftKey ? -1 : 1) : 0)
      const to = dir && lead(dir); if (dir && isGliding() && calm) { e.preventDefault(); return }
      if (dir && to !== null) { e.preventDefault(); go(to) }
    }
    // Anything else that leaves the page halfway, such as dragging the scrollbar, settles to the nearer end.
    const settle = () => { clearTimeout(timer); timer = setTimeout(() => { const first = firstStop(); if (finger || isGliding() || scrollY <= 4 || scrollY >= first - 4) return; go(scrollY > first / 2 ? first : 0) }, 160) }

    addEventListener('wheel', wheel, { passive: false }); addEventListener('touchstart', down, { passive: true }); addEventListener('touchmove', move, { passive: false }); addEventListener('touchend', up); addEventListener('touchcancel', up); addEventListener('keydown', key); addEventListener('scroll', settle, { passive: true })
    return () => { clearTimeout(timer); removeEventListener('wheel', wheel); removeEventListener('touchstart', down); removeEventListener('touchmove', move); removeEventListener('touchend', up); removeEventListener('touchcancel', up); removeEventListener('keydown', key); removeEventListener('scroll', settle) }
  }, [firstStop])
}
