import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { LEVELS, type Level } from '../types'
import { matchesProgram } from '../lib/search'
import { useLang } from '../lib/hooks'
import { fmtMoney } from '../lib/score'
import { programUrl, useStore } from '../lib/store'
import { LEVEL_PHOTO } from '../lib/photos'
import PageHero from '../components/PageHero'
import ProgramCard from '../components/ProgramCard'

export default function Catalog() {
  const { t } = useTranslation()
  const { tr } = useLang()
  const { content, score, hasScore } = useStore()
  const { level: lv } = useParams()
  const [params, setParams] = useSearchParams()
  if (!LEVELS.includes(lv as Level)) return <Navigate to="/programs/bachelor" replace />
  const level = lv as Level
  const isB = level === 'bachelor'
  const list = content.programs[level]
  const fields = ['all', ...new Set(list.map(p => p.field))]
  const field = fields.includes(params.get('field') ?? '') ? params.get('field')! : 'all'
  const q = params.get('q') ?? ''
  const compare = isB && params.get('view') === 'table'
  const mine = isB && hasScore && params.get('mine') === '1'

  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v); else next.delete(k)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const items = list.filter(p =>
    (field === 'all' || p.field === field) &&
    matchesProgram(p, content.fields, q) &&
    (!mine || (p.paid != null && score >= p.paid)))

  return (
    <>
      <PageHero photo={LEVEL_PHOTO[level]} title={t('tab.' + level)} slogan={t('cat.slogan.' + level)} crumbs={[[`/programs/${level}`, t('nav.programs')]]}>
        <div className="hero-tabs">
          {LEVELS.map(l => (
            <Link key={l} to={`/programs/${l}`} aria-current={l === level ? 'page' : undefined}>
              <span>{t('tab.' + l)} <small>{content.programs[l].length}</small></span>
            </Link>
          ))}
        </div>
      </PageHero>

      <section className="sec sec--tight">
        <div className="wrap">
          <div className="filters">
            {fields.length > 2 && (
              <div className="chips">
                {fields.map(f => (
                  <button key={f} type="button" className="chip" aria-pressed={f === field}
                    style={{ ['--c' as string]: f === 'all' ? 'transparent' : content.fields[f].color }} onClick={() => set('field', f === 'all' ? null : f)}>
                    {f === 'all' ? t('field.all') : tr(content.fields[f].name)}
                  </button>
                ))}
              </div>
            )}
            <div className="filters__row">
              <input type="search" className="search" placeholder={t('p.search')} value={q} onChange={e => set('q', e.target.value || null)} aria-label={t('p.search')} />
              {isB && !hasScore && <Link className="inline-link" to="/calculator">{t('nav.calc')}</Link>}
              {isB && hasScore && (
                <label className="toggle toggle--light">
                  <input type="checkbox" checked={mine} onChange={e => set('mine', e.target.checked ? '1' : null)} />
                  <span className="toggle__ui" aria-hidden="true" />
                  <span>{t('p.mine', { n: score })} <Link to="/calculator" className="inline-link">{t('cat.change')}</Link></span>
                </label>
              )}
            </div>
          </div>

          <div className="catalog-bar">
            <p className="found" aria-live="polite">{t('p.found', { n: items.length })}</p>
            {isB && <button className="btn btn--ghost" onClick={() => set('view', compare ? null : 'table')}>
              {t(compare ? 'guide.cards' : 'guide.compare')}
            </button>}
          </div>
          {compare ? (
            <table className="comparison" aria-label={t('guide.compare')}>
              <thead><tr>
                <th>{t('lead.program')}</th><th>{t('guide.fees')}</th>
                <th>{t('p.paid')}</th><th>{t('p.grant')}</th>
              </tr></thead>
              <tbody>
                {items.map(p => (
                  <tr key={p.slug}>
                    <th scope="row"><Link to={programUrl(level, p)}>{tr(p.name)}</Link></th>
                    <td data-label={t('guide.fees')}>{p.price == null ? '—' : fmtMoney(p.price) + ' ₸'}</td>
                    <td data-label={t('p.paid')}>{p.paid ?? '—'}</td>
                    <td data-label={t('p.grant')}>{p.grant ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <motion.ul className="pgrid" layout>
              <AnimatePresence mode="popLayout">
                {items.map((p, i) => <ProgramCard key={p.slug} p={p} level={level} i={i} />)}
              </AnimatePresence>
            </motion.ul>
          )}
          {items.length === 0 && <p className="empty">{t('p.empty')}</p>}
          <p className="pnote">{isB ? t('p.priceNote') + ' ' + t('p.creative') : t('p.ask')}</p>
        </div>
      </section>
    </>
  )
}
