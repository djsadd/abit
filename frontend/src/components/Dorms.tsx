import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { Content } from '../types'
import { useLang } from '../lib/hooks'
import { SectionHead } from './ui'

export default function Dorms({ dorms, bare }: { dorms: Content['dorms']; bare?: boolean }) {
  const { t } = useTranslation()
  const { tr } = useLang()
  return (
    <section className="sec sec--paper2" id="dorm">
      <div className="wrap">
        {!bare && <SectionHead title={t('dm.title')} lead={t('dm.lead')} />}
        <div className="dorms">
          {dorms.map((d, i) => (
            <motion.article key={i} className="dorm">
              <div className="dorm__price"><b>{d.price}</b> <span>{t('dm.month')}</span></div>
              <div className="dorm__bar">
                <i style={{ width: d.share + '%' }} />
              </div>
              <h3>{tr(d.title)}</h3>
              <p>{tr(d.text)}</p>
              <a href={'tel:' + d.phone.replace(/\s/g, '')}>{d.phone}</a>
            </motion.article>
          ))}
        </div>
        <p className="pnote">{t('dm.docs')}</p>
      </div>
    </section>
  )
}
