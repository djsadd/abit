import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { Content } from '../types'
import { useLang } from '../lib/hooks'
import { SectionHead } from './ui'

export default function Why({ why }: { why: Content['why'] }) {
  const { t } = useTranslation()
  const { tr } = useLang()
  return (
    <section className="sec" id="why">
      <div className="wrap">
        <SectionHead title={t('w.title')} />
        <ul className="why">
          {why.map((w, i) => (
            <motion.li key={i}>
              <motion.span className="why__rule" aria-hidden="true" />
              <h3>{tr(w.title)}</h3>
              <p>{tr(w.text)}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
