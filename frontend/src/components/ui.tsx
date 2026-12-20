import { useEffect, useRef, type ReactNode } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'

/** Число, которое плавно «доезжает» до нового значения. */
export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const spring = useSpring(value, { stiffness: 220, damping: 26 })
  const text = useTransform(spring, v => Math.round(v).toString())
  useEffect(() => { spring.set(value) }, [spring, value])
  return <motion.span className={className}>{text}</motion.span>
}

/** Считает от нуля, когда блок впервые попадает в экран. Нечисловой текст показывает как есть. */
export function CountUp({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const m = text.match(/^(\D*)(\d[\d\s]*\d|\d)(\D*)$/)
  const pre = m?.[1] ?? '', post = m?.[3] ?? ''
  const grouped = !!m && /\s/.test(m[2])
  const target = m ? Number(m[2].replace(/\s/g, '')) : 0
  // Год (4 цифры без пробела) крутим от «чуть раньше», а не от нуля.
  const mv = useMotionValue(m && !grouped && target >= 1000 ? target - 40 : 0)
  const shown = useTransform(mv, v => {
    const n = Math.round(v)
    return pre + (grouped ? n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') : String(n)) + post
  })
  useEffect(() => {
    if (!m || !inView) return
    if (reduce) { mv.set(target); return }
    const c = animate(mv, target, { duration: 1.4, ease: [0.16, 1, 0.3, 1] })
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, target, reduce, mv, text])
  return <motion.span ref={ref}>{m ? shown : text}</motion.span>
}

export function Reveal({ children, className, as = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'article' }) {
  const C = as
  return <C className={className}>{children}</C>
}

export function SectionHead({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="shead">
      <Reveal><h2>{title}</h2></Reveal>
      {lead && <Reveal delay={0.08}><p className="lead">{lead}</p></Reveal>}
    </div>
  )
}

export function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  return <article className={className}>{children}</article>
}
