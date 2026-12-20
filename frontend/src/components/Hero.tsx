import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useLang } from '../lib/hooks'
import { useStore } from '../lib/store'
import Icon from './Icon'
import { evaluate } from '../lib/score'

export default function Hero() {
  const { content, score, setScore, altyn, hasScore } = useStore()
  const { t } = useTranslation()
  const { tr } = useLang()
  const { rules, programs } = content
  const { paid } = evaluate(score, altyn, programs.bachelor, rules)
  const portion = score / rules.max_score
  return (
    <section className="wrap space">
      <div className="observatory">
        <div className="trajectory">
          <small className="signal">{t('guide.campaign')}</small>
          <h1>{tr({ru:'Куда я пройду', kk:'Қайда түсемін', en:'Where can I study'})}
            <span>{tr({ru:'с моим баллом?', kk:'осы балмен?', en:'with my score?'})}</span></h1>
          <div className="control">
            <label htmlFor="points">{t('hero.scoreLabel')} {!hasScore && <small> · {t('guide.sample')}</small>}</label>
            <output htmlFor="points">{score} <small>/ {rules.max_score}</small></output>
            <input id="points" type="range" min="0" max={rules.max_score} value={score}
              onChange={event => setScore(+event.target.value)}
              style={{ ['--fill' as string]: portion * 100 + '%' }} />
          </div>
          <div className="choices">
            <Link className="btn btn--wine btn--lg" to={'/programs/bachelor' + (hasScore && paid ? '?mine=1' : '')}>
              {paid && hasScore ? tr({ru:'Смотреть программы', kk:'Бағдарламаларды көру', en:'View matches'}) : t('guide.catalog')}
              <Icon name="arrow" />
            </Link>
            <Link to="/calculator">{t('nav.calc')} <Icon name="diagonal" size={16} /></Link>
          </div>
        </div>
        <div className="system" style={{ ['--angle' as string]: (portion - .68) * 210 + 'deg' }}>
          <div className="satellites" aria-hidden="true"><i/><i/></div>
          <img src="/photos/orbit.webp" alt="" fetchPriority="high" />
          <div className="count" aria-live="polite">
            <strong key={paid}>{paid}</strong>
            <span>{t('u.programs', { count: paid })}</span>
          </div>
          <span className="orbit-label">{tr({ru:'Платное обучение',kk:'Ақылы оқу',en:'Paid tuition'})}</span>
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
