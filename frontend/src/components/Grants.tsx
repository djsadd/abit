import { useTranslation } from 'react-i18next'
import type { Content } from '../types'
import { useLang } from '../lib/hooks'
import { SectionHead, TiltCard } from './ui'

export default function Grants({ grants, bare }: { grants: Content['grants']; bare?: boolean }) {
  const { t } = useTranslation()
  const { tr } = useLang()
  return (
    <section className="sec sec--rose" id="grants">
      <div className="wrap">
        {!bare && <SectionHead title={t('g.title')} lead={t('g.lead')} />}
        <div className="grants">
          {grants.map((g, i) => (
            <TiltCard key={i} className={'grant' + (i === 0 ? ' grant--big' : '')}>
              <b className="grant__v">{tr(g.value)}</b>
              <h3>{tr(g.title)}</h3>
              <p>{tr(g.text)}</p>
            </TiltCard>
          ))}
        </div>
        <p className="pnote">{t('g.note')}</p>
      </div>
    </section>
  )
}
