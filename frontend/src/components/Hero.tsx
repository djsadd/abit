import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useLang } from '../lib/hooks'
import { useStore } from '../lib/store'
import Icon from './Icon'

export default function Hero() {
  const { t } = useTranslation()
  const { lang } = useLang()
  return (
    <section className="wrap edition">
      <div className="editorial">
        <div className="rubric">{t('guide.campaign')}</div>
        <h1>{lang === 'kk' ? <>TAU-ға <em>түс</em></> :
          <>{lang === 'en' ? 'Join' : 'Поступай'} <em>{lang === 'ru' && 'в '}TAU</em></>}</h1>
        <p>{t('guide.intro')}</p>
        <div className="actions">
          <Link to="/#programs" className="btn btn--wine btn--lg">{t('guide.choose')} <Icon name="arrow" /></Link>
          <Link to="/admission">{t('steps.title')} <Icon name="diagonal" size={16} /></Link>
        </div>
      </div>
      <div className="arch" aria-hidden="true">
        <figure><img src="/photos/edition.webp" alt="" fetchPriority="high" /></figure>
        <svg className="seal" viewBox="0 0 150 150">
          <defs><path id="sealPath" d="M75 75m-53 0a53 53 0 1 1 106 0a53 53 0 1 1-106 0"/></defs>
          <circle cx="75" cy="75" r="70" fill="none" stroke="currentColor"/>
          <text><textPath href="#sealPath" textLength="332">TURAN-ASTANA UNIVERSITY • EST. 1998 • </textPath></text>
          <path d="M75 29 Q78 72 120 75 Q78 78 75 121 Q72 78 30 75 Q72 72 75 29" fill="currentColor"/>
          <path d="M49 49 101 101M49 101 101 49" stroke="currentColor" strokeWidth="2" />
        </svg>
        <small>TAU &nbsp; / &nbsp; {t('guide.city')}</small>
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
      {tools.map(([url, title, caption], i) => (
        <Link key={url} to={url} className="shortcut">
          <span className="chapter">0{i + 1}</span>
          <h2>{t(title)}</h2>
          <p>{t(caption, { n: content.quiz.length })}</p>
          <span className="shortcut__arrow"><Icon name="diagonal" size={24} /></span>
        </Link>
      ))}
    </div>
  )
}
