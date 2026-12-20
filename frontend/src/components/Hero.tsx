import { useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useLang } from '../lib/hooks'
import { useStore } from '../lib/store'
import Icon from './Icon'

export default function Hero() {
  const { t } = useTranslation()
  const { lang, tr } = useLang()
  const { content } = useStore()
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const fields = [...new Set(content.programs.bachelor.map(p => p.field))]
  const title = tr({ru:'Твой старт', kk:'Жаңа қадам', en:'Your start'})
  return (
    <>
      <section className="poster">
        <div className="wrap poster-grid">
          <div className="manifesto">
            <div className="ticket">{t('guide.campaign')}</div>
            <h1>{title}<br /><span>{lang === 'ru' ? 'в TAU' : lang === 'kk' ? 'TAU-да' : 'at TAU'}</span></h1>
            <p>{tr({ru:'Что тебе ближе — дизайн, технологии или бизнес? Ответь на пять вопросов и найди своё направление.', kk:'Дизайн, технология әлде бизнес пе? Бес сұраққа жауап беріп, өз бағытыңды тап.', en:'Design, tech or business? Answer five questions to find a field that fits you.'})}</p>
            <div className="moves">
              <Link to="/quiz" className="btn btn--lg">{t('quiz.start')} <Icon name="diagonal" /></Link>
              <Link to="/#programs" className="btn btn--lg">{t('guide.catalog')} <Icon name="arrow" /></Link>
            </div>
          </div>
          <div className="collage" aria-hidden="true">
            <div className="explosion" />
            <img src="/photos/pulse.webp" alt="" fetchPriority="high" />
            <svg className="ink" viewBox="0 0 180 135" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
              <path pathLength="1" d="M166 113 Q125 3 65 41 C17 75 124 107 104 45 Q91 5 13 33 M44 9 10 34 47 45"/>
            </svg>
            <span className="sticker">ASTANA<span>✳</span>KZ</span>
            <svg className="grin" viewBox="0 0 100 100" stroke="currentColor" strokeWidth="5">
              <circle cx="50" cy="50" r="46" fill="var(--lime)"/>
              <path d="M38 24v21m23-21v21M22 55q29 48 56 0" fill="none"/>
            </svg>
          </div>
        </div>
      </section>
      <section className={'ticker' + (paused ? ' stopped' : '')} aria-label={t('prog.title')}>
        {!reduced && <button aria-pressed={paused} aria-label={tr({ru:'Пауза',kk:'Кідірту',en:'Pause'})} onClick={() => setPaused(!paused)}>
          {paused ? '▶' : 'Ⅱ'}
        </button>}
        <div className="track">
          {[0,1].map(copy => <div key={copy} aria-hidden={copy === 1}>
            {fields.map(f => <Link tabIndex={copy ? -1 : 0} key={f} to={'/programs/bachelor?field=' + f}>{tr(content.fields[f].name)}</Link>)}
          </div>)}
        </div>
      </section>
    </>
  )
}

const tools = [
  ['/calculator', 'nav.calc', 'guide.score'],
  ['/grants', 'g.title', 'guide.grants'],
  ['/quiz', 'guide.quiz', 'guide.test'],
] as const

export function Shortcuts() {
  const { t } = useTranslation()
  const { content } = useStore()
  return (
    <div className="wrap shortcuts">
      {tools.map(([url, title, caption], i) => (
        <Link key={url} to={url} className="shortcut">
          <strong>[ 0{i + 1} ]</strong>
          <h2>{t(title)}</h2>
          <p>{t(caption, { n: content.quiz.length })}</p>
          <span className="shortcut__arrow"><Icon name="diagonal" size={32} /></span>
        </Link>
      ))}
    </div>
  )
}
