import { useTranslation } from 'react-i18next'
import { useStore } from '../lib/store'
import { Link } from 'react-router'
import { programStatus, evaluate } from '../lib/score'
import ProgramCard from '../components/ProgramCard'
import { Reveal } from '../components/ui'

const RANK = { grant: 0, paid: 1, short: 2 } as const

export default function CalculatorPage() {
  const { t } = useTranslation()
  const { content, score, hasScore, setScore, altyn, setAltyn } = useStore()
  const { rules, programs } = content
  const res = evaluate(score, altyn, programs.bachelor, rules)
  // Сначала то, куда балл проходит на грант, потом платное, потом «не хватает».
  const sorted = [...content.programs.bachelor].sort((a, b) => RANK[programStatus(a, score).kind] - RANK[programStatus(b, score).kind])
  return (
    <>
      <section className="wrap calculator">
        <div>
          <h1>{t('nav.calc')}</h1>
          <p>{t('hero.lead')}</p>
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
          <div><b>{res.paid}</b>{t('sheet.paid')}</div>
          <div><b>{res.grant}</b>{t('sheet.grant')}</div>
          <p>{res.rector.kind === 'no' ? t('r.no', { n: res.rector.by, min: rules.rector_min }) : t('r.' + res.rector.kind)}</p>
          <small>{t('res.note')}</small>
        </div>
      </section>
      <section className="sec sec--tight">
        <div className="wrap">
          <Reveal><h2 className="sloganh sloganh--sm">{t('calc.listH', { n: score })}</h2></Reveal>
          <Link className="btn btn--wine compare-link" to={'/programs/bachelor?view=table' + (hasScore && res.paid ? '&mine=1' : '')}>{t('guide.compare')}</Link>
          <ul className="pgrid">{sorted.map((p, i) => <ProgramCard preview key={p.slug} p={p} level="bachelor" i={i} />)}</ul>
        </div>
      </section>
    </>
  )
}
