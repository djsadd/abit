import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { LEVELS, type Level } from '../types'
import { useLang } from '../lib/hooks'
import { programUrl, useStore } from '../lib/store'
import { FIELD_PHOTO, Photo } from '../lib/photos'
import { matchesProgram } from '../lib/search'
import Hero, { Shortcuts } from '../components/Hero'
import Facts from '../components/Facts'
import Gallery from '../components/Gallery'
import CampusTour from '../components/CampusTour'
import Icon from '../components/Icon'

function ProgramFinder() {
  const { t } = useTranslation()
  const { tr } = useLang()
  const { content } = useStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [level, setLevel] = useState<Level>('bachelor')
  const programs = content.programs[level]
  const results = programs.filter(p => matchesProgram(p, content.fields, q))
  const fields = [...new Set(programs.map(p => p.field))]
  const query = q.trim()
  const catalog = '/programs/' + level
  return (
    <section className="wrap finder" id="programs">
      <div className="section-row">
        <h2>{t('prog.title')}</h2>
        <Link to={catalog}>{t('guide.catalog')} <Icon name="arrow" /></Link>
      </div>
      <div className="finder__controls">
        <div className="hero-tabs">
          {LEVELS.map(l => (
            <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>
              {t('tab.' + l)} <small>{content.programs[l].length}</small>
            </button>
          ))}
        </div>
        <form role="search" onSubmit={event => {
          event.preventDefault()
          navigate(catalog + (query ? '?q=' + encodeURIComponent(query) : ''))
        }}>
          <button aria-label={t('home.find')}><Icon name="search" /></button>
          <input type="search" name="q" value={q} onChange={e => setQ(e.target.value)}
            placeholder={t('guide.search')} aria-label={t('guide.search')} />
        </form>
      </div>
      {query ? <div className="results">
        <p role="status">{results.length ? t('p.found', { n: results.length }) : t('guide.empty')}</p>
        {results.map(p => <Link key={p.slug} to={programUrl(level, p)}>
          {tr(p.name)} <small>{p.code}</small><Icon name="diagonal" size={18} />
        </Link>)}
      </div> : <div className="directions">
        {fields.map(f => {
          const count = programs.filter(p => p.field === f).length
          return (
            <Link key={f} to={catalog + '?field=' + f}>
              <Photo name={FIELD_PHOTO[f]} sizes="94px" />
              <div><h3>{tr(content.fields[f].name)}</h3><span>{count} {t('u.programs', { count })}</span></div>
              <Icon name="diagonal" size={18} />
            </Link>
          )
        })}
      </div>}
    </section>
  )
}

export default function Home() {
  const { t } = useTranslation()
  const { content } = useStore()
  return (
    <>
      <Hero />
      <Shortcuts />
      <ProgramFinder />
      <section className="wrap">
        <div className="admission-banner">
          <div><h2>{t('adm2.title')}</h2><p>{t('guide.plan')}</p></div>
          <Link className="btn btn--lg" to="/admission">{t('steps.title')} <Icon name="arrow" /></Link>
          <Link className="btn btn--line btn--lg" to="/admission#docs">{t('nav.docs')}</Link>
        </div>
      </section>
      <section className="wrap life">
        <div className="section-row">
          <h2>{t('guide.campus')}</h2>
          <div className="life__links">
            <CampusTour />
            <Link to="/campus">{t('campus.title')} <Icon name="arrow" /></Link>
          </div>
        </div>
        <Gallery shots={[
          { name: 'dance', caption: t('gal.dance'), wide: true, tall: true },
          { name: 'class', caption: t('gal.class') },
          { name: 'it-lab', caption: t('gal.it') },
          { name: 'awards', caption: t('gal.awards') },
          { name: 'concert', caption: t('gal.concert') },
          { name: 'library', caption: t('gal.library') },
        ]} />
      </section>
      <Facts facts={content.facts} />
      <section className="wrap help">
        <h2>{t('home.ctaH')}</h2>
        <Link className="btn btn--wine btn--lg" to="/contacts#apply">{t('hero.consult')}</Link>
        <a className="btn btn--ghost btn--lg" href={content.contacts.links.telegram} target="_blank" rel="noopener">{t('nav.ask')}</a>
      </section>
    </>
  )
}
