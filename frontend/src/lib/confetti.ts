import confetti from 'canvas-confetti'

// Цвета бланка: печать, графит, маркер, штамп.
const COLORS = ['#8A1538', '#2E2F33', '#FFE45C', '#2347A6', '#F7F7F4']

export function burst(origin?: { x: number; y: number }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const o = origin ?? { x: 0.5, y: 0.6 }
  confetti({ particleCount: 90, spread: 75, startVelocity: 42, origin: o, colors: COLORS, scalar: 0.9 })
  setTimeout(() => confetti({ particleCount: 50, spread: 110, startVelocity: 28, origin: o, colors: COLORS, scalar: 0.7 }), 180)
}

/** Центр элемента в долях экрана — для origin. */
export function originOf(el: Element | null) {
  if (!el) return undefined
  const r = el.getBoundingClientRect()
  return { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight }
}
