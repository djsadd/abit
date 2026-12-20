import { useTranslation } from 'react-i18next'
import type { Content } from '../types'
import { useLang } from '../lib/hooks'

export default function Steps({ steps }: { steps: Content['steps'] }) {
  const { tr } = useLang()
  const { t } = useTranslation()
  return (
    <section className="sec" id="steps">
      <div className="wrap">
        <h2>{tr({ru:'Календарь приёма',kk:'Қабылдау күнтізбесі',en:'Admissions calendar'})}</h2>
        <ol className="dates">
          {steps.map((step, i) => (
            <li key={i}>
              <span aria-hidden="true">0{i+1}</span>
              <time>{tr(step.date)}</time>
              <h3>{tr(step.title)}</h3>
              <p>{tr(step.text)}</p>
            </li>
          ))}
        </ol>
        <a className="btn btn--wine" href="#docs">{t('nav.docs')} ↓</a>
      </div>
    </section>
  )
}
