// Holds the page exactly where it is after it has moved itself, until the swipe that
// moved it has run out. Browsers won't let a page cancel the momentum of a swipe that is
// already scrolling, so the page is made unscrollable for that moment instead.
const REST = 90 // a pause this long (ms) separates two swipes
const QUIET = 4 // this many still checks in a row, 50 ms apart, and the old swipe is over
const LONGEST = 2600 // after this, any real push counts as a new swipe
let on = false, from = 0, until = 0, timer = 0, last = 0, speed = 0, rises = 0, quiet = 0

export const isHeld = () => on
const free = () => { on = false; clearInterval(timer); document.documentElement.classList.remove('held') }
export function hold(ms) {
  const now = performance.now()
  on = true; from = now; until = now + ms; rises = 0; quiet = 0
  document.documentElement.classList.add('held')
  clearInterval(timer)
  let tick = now
  timer = setInterval(() => {
    const t = performance.now(), busy = t - tick > 110 // the page itself stalled, so silence proves nothing
    tick = t; quiet = busy ? 0 : quiet + 1
    if (quiet >= QUIET && t > until) free()
  }, 50)
}

// Speed, not size: after a busy moment the browser merges several small steps into one big one.
function wheel(e) {
  const t = e.timeStamp, gap = t - last, size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 32 : 1), v = size / Math.max(gap, 8)
  rises = gap < REST && v > speed * 1.25 + 0.15 ? rises + 1 : 0
  last = t; speed = v; quiet = 0
  if (!on) return
  if (t > until && ((rises > 2 && size > 8) || (t - from > LONGEST && size > 8))) { free(); return }
  if (e.cancelable) e.preventDefault()
  e.stopImmediatePropagation()
}
if (typeof window !== 'undefined') addEventListener('wheel', wheel, { passive: false, capture: true })
