import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useLang } from '../lib/hooks'
import { programUrl, useStore } from '../lib/store'
import { fmtMoney } from '../lib/score'
import PageHero from '../components/PageHero'
import Grants from '../components/Grants'
import { Reveal } from '../components/ui'

export default function GrantsPage() {
  const { t } = useTranslation()
  const { tr } = useLang()
  const { content } = useStore()
  const bach = content.programs.bachelor
  const prices = [...new Set(bach.map(p => p.price!))].sort((a, b) => a - b)
  const max = prices[prices.length - 1]
  return (
    <>
      <PageHero art="cap" title={t('g.title')} crumbs={[['/grants', t('nav.grants')]]}>
        <Link className="btn btn--gold" to="/calculator">{t('nav.calc')}</Link>
        <Link className="btn btn--line" to="#fees">{t('price.h')}</Link>
      </PageHero>
      <Grants grants={content.grants} bare />
      <section className="sec" id="fees">
        <div className="wrap">
          <Reveal><h2 className="sloganh">{t('price.h')}</h2></Reveal>
          <ul className="prices">
            {prices.map((price, i) => (
              <Reveal as="li" key={price} delay={i * 0.08} className="price">
                <div className="price__top">
                  <b>{fmtMoney(price)} <small>{t('p.year')}</small></b>
                  <span className="price__bar"><i style={{ width: (price / max) * 100 + '%' }} /></span>
                </div>
                <div className="price__list">
                  {bach.filter(p => p.price === price).map(p => (
                    <Link key={p.slug} to={programUrl('bachelor', p)} style={{ ['--c' as string]: content.fields[p.field].color }}>{tr(p.name)}</Link>
                  ))}
                </div>
              </Reveal>
            ))}
          </ul>
          <p className="pnote">{t('p.priceNote')} {t('p.ask')}</p>
        </div>
      </section>
    </>
  )
}
