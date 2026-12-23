import { useEffect, useRef } from 'react'

// One clock for the whole page. Every moving part reads the same eased scroll
// position, so the sections move together instead of each having its own animation.
const parts = new Set()
let y = 0, raf = 0, gliding = 0
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function frame() {
  const target = scrollY
  y = gliding || still() || Math.abs(target - y) > innerHeight * 3 ? target : y + (target - y) * 0.16
  if (Math.abs(target - y) < 0.3) y = target
  parts.forEach((f) => f(y))
  raf = y === target ? 0 : requestAnimationFrame(frame)
}
export const wake = () => { if (!raf) raf = requestAnimationFrame(frame) }

// A quick, eased travel to a place on the page. Long trips take only slightly longer than short ones.
let held = false // a held trip can't be interrupted, so it never stops halfway
export const isGliding = () => gliding !== 0
export function glideTo(top, ms, hold = false) {
  cancelAnimationFrame(gliding); gliding = 0; held = hold
  const from = scrollY, to = Math.max(0, Math.min(top, document.documentElement.scrollHeight - innerHeight)), far = Math.abs(to - from) / innerHeight
  const time = ms ?? Math.min(1150, 520 + far * 80)
  if (still() || !time || far < 0.01) { scrollTo({ top: to, behavior: 'instant' }); held = false; return }
  const t0 = performance.now()
  const go = (now) => {
    const t = Math.min(1, (now - t0) / time), e = hold ? (1 - Math.cos(Math.PI * t)) / 2 : t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
    scrollTo({ top: from + (to - from) * e, behavior: 'instant' })
    gliding = t < 1 ? requestAnimationFrame(go) : 0
    if (t >= 1) held = false
  }
  gliding = requestAnimationFrame(go)
}
const stop = () => { if (held) return; cancelAnimationFrame(gliding); gliding = 0 }
if (typeof window !== 'undefined') ['wheel', 'touchstart', 'keydown'].forEach((k) => addEventListener(k, stop, { passive: true }))

export function useFlow(fn) {
  const f = useRef(fn)
  useEffect(() => { f.current = fn })
  useEffect(() => {
    const run = (v) => f.current(v)
    parts.add(run); y = scrollY; wake()
    addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake)
    return () => { parts.delete(run); removeEventListener('scroll', wake); removeEventListener('resize', wake) }
  }, [])
}

// Which project the wall should return to after a project page.
export const place = { at: 0 }

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a, b, t) => a + (b - a) * t
export const ease = (t) => t * t * (3 - 2 * t)
// Distance from the top of the document, unaffected by sticky or transforms on children.
export const topOf = (el) => el.getBoundingClientRect().top + scrollY
