import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useStore } from '../lib/store'
import Icon from './Icon'

const slides = [
  ['welcome', 'guide.welcome', 'guide.intro', '/#programs', 'guide.choose', '/admission', 'steps.title'],
  ['hero-stairs', 'g.title', 'guide.aid', '/grants', 'home.grantsMore', '/calculator', 'nav.calc'],
  ['campus', 'guide.campus', 'guide.dorm', '/campus', 'campus.title', '/contacts', 'nav.contacts'],
] as const

export default function Hero() {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const [photo, title, intro, primary, action, secondary, other] = slides[index]
  const move = (by: number) => setIndex(i => (i + by + slides.length) % slides.length)
  return (
    <section className={'welcome welcome--' + photo} aria-label={t('guide.campaign')}>
      <img key={photo} className="welcome__image" src={`/photos/${photo}.webp`} alt="" fetchPriority="high" />
      <div className="wrap welcome__in">
        <div className="welcome__copy" aria-live="polite">
          <span className="eyebrow">{t('guide.campaign')}</span>
          <h1>{t(title)}</h1>
          <p>{t(intro)}</p>
          <div className="welcome__links">
            <Link className="btn btn--wine btn--lg" to={primary}>{t(action)} <Icon name="arrow" /></Link>
            <Link className="btn btn--line btn--lg" to={secondary}>{t(other)}</Link>
          </div>
        </div>
        <div className="welcome__bottom">
          <button aria-label={t('guide.prev')} onClick={() => move(-1)}><Icon name="arrow" /></button>
          <button aria-label={t('guide.next')} onClick={() => move(1)}><Icon name="arrow" /></button>
          <span className="position">0{index + 1}<span><i style={{ width: (index + 1) / slides.length * 100 + '%' }} /></span>
            <span>0{slides.length}</span>
          </span>
          <span className="city"><Icon name="pin" size={18} />{t('guide.city')}</span>
        </div>
      </div>
    </section>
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
      {tools.map(([url, title, caption]) => (
        <Link key={url} to={url} className="shortcut">
          <h2>{t(title)}</h2>
          <p>{t(caption, { n: content.quiz.length })}</p>
          <span className="shortcut__arrow"><Icon name="arrow" size={19} /></span>
          <span className="shortcut__art" aria-hidden="true" />
        </Link>
      ))}
    </div>
  )
}
