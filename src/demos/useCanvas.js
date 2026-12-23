import { useEffect, useRef } from 'react'

// Runs draw(ctx, w, h, dt) every frame while the canvas is on screen.
export default function useCanvas(draw) {
  const ref = useRef(null), fn = useRef(draw)
  useEffect(() => { fn.current = draw })
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    let raf = 0, last = 0, w = 0, h = 0
    const size = () => {
      const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1)
      w = r.width; h = r.height; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0)
    }
    const tick = (t) => { const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; if (w) fn.current(ctx, w, h, dt); raf = requestAnimationFrame(tick) }
    const ro = new ResizeObserver(size); ro.observe(c); size()
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = 0; raf = requestAnimationFrame(tick) } }); io.observe(c)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [])
  return ref
}
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
