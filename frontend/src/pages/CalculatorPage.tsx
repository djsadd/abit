import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../lib/store'
import { Link } from 'react-router'
import { programStatus, evaluate } from '../lib/score'
import ProgramCard from '../components/ProgramCard'
import PageHero from '../components/PageHero'
import { useLang } from '../lib/hooks'

const RANK = { grant: 0, paid: 1, short: 2 } as const

export default function CalculatorPage() {
  const { t } = useTranslation()
  const { content, score, hasScore, setScore, altyn, setAltyn } = useStore()
  const { tr } = useLang()
  const [filter, setFilter] = useState<'all' | 'paid' | 'grant'>('all')
  const { rules, programs } = content
  const res = evaluate(score, altyn, programs.bachelor, rules)
  // Сначала то, куда балл проходит на грант, потом платное, потом «не хватает».
  const sorted = [...content.programs.bachelor].sort((a, b) => RANK[programStatus(a, score).kind] - RANK[programStatus(b, score).kind])
  const shown = sorted.filter(p => filter === 'all' || (p[filter] != null && score >= p[filter]))
  return (
    <>
      <PageHero art="calculator" title={t('nav.calc')} slogan={t('hero.lead')} crumbs={[['/calculator', t('nav.calc')]]} />
      <section className="wrap calculator">
        <div className="score-panel">
          <label className="score-input">
            {t(hasScore ? 'hero.scoreLabel' : 'guide.sample')}
            <input type="number" inputMode="numeric" min={0} max={rules.max_score}
              value={score} onFocus={e => e.target.select()}
              onChange={e => setScore(Math.min(rules.max_score, Math.max(0, Math.round(+e.target.value))))} />
            {t('hero.of', { max: rules.max_score })}
          </label>
          <input type="range" min={0} max={rules.max_score} value={score}
            onChange={e => setScore(+e.target.value)} aria-label={t('hero.scoreLabel')}
            style={{ ['--fill' as string]: score / rules.max_score * 100 + '%' }} />
          <label className="toggle">
            <input type="checkbox" checked={altyn} onChange={e => setAltyn(e.target.checked)} />
            <span className="toggle__ui" aria-hidden="true" />
            {t('hero.altyn')}
          </label>
        </div>
        <div className="estimate" aria-live="polite">
          <div><b key={res.paid}>{res.paid}</b>{t('sheet.paid')}</div>
          <div><b key={res.grant}>{res.grant}</b>{t('sheet.grant')}</div>
          <p>{res.rector.kind === 'no' ? t('r.no', { n: res.rector.by, min: rules.rector_min }) : t('r.' + res.rector.kind)}</p>
          <small>{t('res.note')}</small>
        </div>
      </section>
      <section className="sec sec--tight">
        <div className="wrap">
          <div className="cal-results">
            <h2>{t('prog.title')}</h2>
            <Link className="btn btn--wine compare-link" to={'/programs/bachelor?view=table' + (hasScore && res.paid ? '&mine=1' : '')}>{t('guide.compare')}</Link>
          </div>
          <div className="hero-tabs result-tabs">
            {(['all','paid','grant'] as const).map((key,i) => (
              <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {[t('field.all'), tr({ru:'Платное',kk:'Ақылы',en:'Paid'}), tr({ru:'Грант 2025',kk:'Грант 2025',en:'2025 grant'})][i]}
                <small>{[sorted.length,res.paid,res.grant][i]}</small>
              </button>
            ))}
          </div>
          {!shown.length && <p role="status">{tr({ru:'Для этого балла в выбранной категории программ нет.',kk:'Бұл санатта осы балға сәйкес бағдарлама жоқ.',en:'No programs in this category match the score.'})}</p>}
          <ul className="pgrid">{shown.map((p, i) => <ProgramCard preview key={p.slug} p={p} level="bachelor" i={i} />)}</ul>
        </div>
      </section>
    </>
  )
}
