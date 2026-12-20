import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import type { Level } from '../types'
import { useLang } from '../lib/hooks'
import { findProgram, useStore } from '../lib/store'
import { FIELD_PHOTO } from '../lib/photos'
import { fmtMoney, programStatus } from '../lib/score'
import PageHero from '../components/PageHero'
import ProgramCard, { Bookmark, StatusBadge } from '../components/ProgramCard'
import LeadForm from '../components/LeadForm'
import { AnimatedNumber, Reveal } from '../components/ui'
import NotFound from './NotFound'

export default function ProgramPage() {
  const { t } = useTranslation()
  const { tr } = useLang()
  const { content, score, hasScore, setScore } = useStore()
  const { level: lv, slug } = useParams()
  const p = findProgram(content, lv, slug)
  if (!p) return <NotFound />
  const level = lv as Level
  const isB = level === 'bachelor'
  const field = content.fields[p.field]
  const st = programStatus(p, score)
  const similar = content.programs[level].filter(x => x.field === p.field && x.slug !== p.slug).slice(0, 3)

  const facts: [string, string][] = [
    [t('pp.level'), t('tab.' + level)],
    [t('p.code'), p.code ?? t('p.nocode')],
    [t('pp.lang'), t('pp.langV')],
    ...(isB ? [[t('pp.duration'), t('pp.durationV')] as [string, string]] : []),
  ]

  return (
    <>
      <PageHero art="program" photo={FIELD_PHOTO[p.field]} title={tr(p.name)} slogan={tr(field.name)}
        crumbs={[[`/programs/${level}`, t('tab.' + level)], [`/program/${level}/${p.slug}`, p.code ?? tr(p.name)]]}>
        <Link className="btn btn--gold btn--lg" to="#apply">{t('nav.apply')}</Link>
        <Bookmark p={p} level={level} />
      </PageHero>

      <section className="sec sec--tight">
        <div className="wrap">
          <ul className="factrow">
            {facts.map(([k, v], i) => (
              <li key={k} style={{ animationDelay: i * 60 + 'ms' }}>
                <span>{k}</span><b>{v}</b>
              </li>
            ))}
          </ul>

          {isB && p.price != null ? (
            <div className="pbig">
              <Reveal className="pbig__card pbig__card--wine">
                <span>{t('guide.fees')}</span>
                <b>{fmtMoney(p.price)} ₸</b>
                <small>{t('pp.total', { sum: fmtMoney(p.price * 4) })}</small>
              </Reveal>
              <Reveal delay={0.06} className="pbig__card">
                <span>{t('p.grant')}</span>
                <b>{p.grant ?? '—'}</b>
                <small>{t('p.paid')}: {p.paid}</small>
              </Reveal>
              <Reveal delay={0.12} className={'pbig__card pbig__card--chance pbig__card--' + st.kind}>
                <span>{t(hasScore ? 'pp.chance' : 'guide.sample')}</span>
                <div className="pbig__score">
                  <AnimatedNumber value={score} />
                  <input type="range" min={0} max={content.rules.max_score} value={score} onChange={e => setScore(+e.target.value)}
                    aria-label={t('hero.scoreLabel')} style={{ ['--fill' as string]: (score / content.rules.max_score) * 100 + '%' }} />
                </div>
                <StatusBadge p={p} />
              </Reveal>
            </div>
          ) : (
            <Reveal className="pask">{t('p.ask')}</Reveal>
          )}

          {isB && <p className="pnote">{t('p.priceNote')} {t('res.note')}</p>}
          {isB && <Reveal className="pgrants">
            <b>{t('pp.grantsH')}</b>
            <span>{t('pp.grantsP')}</span>
            <Link className="more" to="/grants">{t('home.grantsMore')}</Link>
          </Reveal>}
        </div>
      </section>

      {similar.length > 0 && (
        <section className="sec sec--paper2 sec--tight">
          <div className="wrap">
            <Reveal><h2 className="sloganh sloganh--sm">{t('pp.similar')}</h2></Reveal>
            <ul className="pgrid">{similar.map((x, i) => <ProgramCard key={x.slug} p={x} level={level} i={i} />)}</ul>
          </div>
        </section>
      )}

      <section className="sec sec--wine">
        <div className="wrap contacts">
          <div>
            <Reveal><h2 className="sloganh">{t('pp.applyH')}</h2></Reveal>
            <Reveal delay={0.06}><p className="lead">{t('pp.applyP')}</p></Reveal>
          </div>
          <Reveal delay={0.1}><LeadForm initial={{ level, program: (p.code ? p.code + ' ' : '') + p.name.ru }} /></Reveal>
        </div>
      </section>
    </>
  )
}
