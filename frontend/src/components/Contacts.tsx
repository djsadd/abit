import { useTranslation } from 'react-i18next'
import { useLang } from '../lib/hooks'
import { useStore } from '../lib/store'
import LeadForm, { type LeadPrefill } from './LeadForm'
import { Reveal } from './ui'

export default function Contacts({ prefill }: { prefill?: LeadPrefill | null }) {
  const { t } = useTranslation()
  const { tr } = useLang()
  const c = useStore().content.contacts
  return (
    <section className="sec contact-page">
      <div className="wrap contacts">
        <div>
          <a className="call" href={'tel:' + c.groups[0].phones[0].replace(/\s/g, '')}>{c.groups[0].phones[0]} ↗</a>
          <Reveal delay={0.05}><p className="lead">{t('c.lead')}</p></Reveal>
          <Reveal delay={0.1}>
            <p className="addr">{tr(c.address)}</p>
            <p className="hours">{tr(c.hours)}</p>
            <div className="contacts__btns">
              <a className="btn btn--gold" href={c.links.telegram} target="_blank" rel="noopener">{t('c.bot')}</a>
              <a className="btn btn--line" href={c.links.map} target="_blank" rel="noopener">{t('c.map')}</a>
              <a className="btn btn--line" href={c.links.zoom} target="_blank" rel="noopener">{t('c.zoom')}</a>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <dl className="phones">
              {c.groups.map((g, i) => (
                <div key={i}>
                  <dt>{tr(g.title)}</dt>
                  {g.phones.slice(i === 0 ? 1 : 0).map(ph => <dd key={ph}><a href={'tel:' + ph.replace(/\s|\(.*\)/g, '')}>{ph}</a></dd>)}
                  {i === 0 && <dd><a href={'mailto:' + c.email}>{c.email}</a></dd>}
                </div>
              ))}
              <div>
                <dt>{t('c.social')}</dt>
                <dd><a href={c.links.instagram} target="_blank" rel="noopener">Instagram @tau_edu.kz</a></dd>
                <dd><a href={c.links.youtube} target="_blank" rel="noopener">YouTube</a></dd>
                <dd><a href={c.links.facebook} target="_blank" rel="noopener">Facebook</a></dd>
              </div>
            </dl>
          </Reveal>
        </div>
        <Reveal delay={0.1}><LeadForm prefill={prefill} /></Reveal>
      </div>
    </section>
  )
}
