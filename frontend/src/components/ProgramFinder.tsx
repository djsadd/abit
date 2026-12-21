import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { LEVELS, type Level } from '../types'
import { useLang } from '../lib/hooks'
import { programUrl, useStore } from '../lib/store'
import { FIELD_PHOTO, Photo } from '../lib/photos'
import { matchesProgram } from '../lib/search'
import Icon from './Icon'

export default function ProgramFinder() {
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
