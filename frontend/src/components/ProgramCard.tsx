import { Link } from 'react-router'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { Level, Program } from '../types'
import { useLang } from '../lib/hooks'
import { programUrl, useStore } from '../lib/store'
import { fmtMoney, programStatus } from '../lib/score'
import Icon from './Icon'

export function Bookmark({ p, level }: { p: Program; level: Level }) {
  const { tr } = useLang()
  const { saved, toggleSaved } = useStore()
  const url = programUrl(level, p)
  const label = tr({ ru: 'В избранное', kk: 'Таңдаулыларға', en: 'Save program' })
  return <button className="bookmark" type="button" title={label} aria-label={label + ' · ' + tr(p.name)}
    aria-pressed={saved.includes(url)} onClick={() => toggleSaved(url)}><Icon name="save" /></button>
}

export function StatusBadge({ p }: { p: Program }) {
  const { t } = useTranslation()
  const { score } = useStore()
  const st = programStatus(p, score)
  return (
    <motion.span key={st.kind} className={'badge badge--' + st.kind} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
      {st.kind === 'short' ? t('b.short', { n: st.by }) : t('b.' + st.kind)}
    </motion.span>
  )
}

export default function ProgramCard({ p, level, i = 0, preview = false }: { p: Program; level: Level; i?: number; preview?: boolean }) {
  const { t } = useTranslation()
  const { tr } = useLang()
  const { content, hasScore } = useStore()
  const isB = level === 'bachelor'
  return (
    <motion.li layout className="pcard" style={{ ['--c' as string]: content.fields[p.field].color }}
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      transition={{ delay: Math.min(i, 12) * 0.03, type: 'spring', stiffness: 300, damping: 30 }}>
      <Link to={programUrl(level, p)} className="pcard__link">
        <span className="pcard__field">{tr(content.fields[p.field].name)}</span>
        <h3>{tr(p.name)}</h3>
        <span className="pcard__code">{p.code ?? t('p.nocode')}</span>
        <span className="pcard__foot">
          {isB && p.price != null
            ? <span className="pcard__price">{fmtMoney(p.price)} <small>{t('p.year')}</small></span>
            : <span className="pcard__price pcard__price--ask">{t('p.priceAsk')}</span>}
          {isB && (hasScore || preview ? <StatusBadge p={p} /> : <span className="badge badge--paid">{t('guide.min', { n: p.paid })}</span>)}
        </span>
        <span className="pcard__arrow"><Icon name="diagonal" size={22} /></span>
      </Link>
      <Bookmark p={p} level={level} />
    </motion.li>
  )
}
