import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useStore } from '../lib/store'
import Hero, { Shortcuts } from '../components/Hero'
import Facts from '../components/Facts'
import Gallery from '../components/Gallery'
import CampusTour from '../components/CampusTour'
import Icon from '../components/Icon'
import ProgramFinder from '../components/ProgramFinder'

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
