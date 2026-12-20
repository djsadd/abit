import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { Content } from '../types'
import { useLang } from '../lib/hooks'
import { SectionHead } from './ui'

export default function Steps({ steps, bare }: { steps: Content['steps']; bare?: boolean }) {
  const { t } = useTranslation()
  const { tr } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  // Линия пути «прорисовывается» по мере прокрутки.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 60%'] })
  const draw = useSpring(scrollYProgress, { stiffness: 100, damping: 25 })

  return (
    <section className="sec" id="steps">
      <div className="wrap">
        {!bare && <SectionHead title={t('steps.title')} lead={t('steps.lead')} />}
        <div className="road" ref={ref}>
          <span className="road__track" aria-hidden="true"><motion.span className="road__line" style={{ ['--draw' as string]: draw }} /></span>
          <ol className="road__list">
          {steps.map((s, i) => (
            <motion.li key={i}>
              <motion.span className="road__num" aria-hidden="true">{i + 1}</motion.span>
              <time>{tr(s.date)}</time>
              <h3>{tr(s.title)}</h3>
              <p>{tr(s.text)}</p>
            </motion.li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
