import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useStore } from '../lib/store'
import PageHero from '../components/PageHero'
import Dorms from '../components/Dorms'
import Gallery from '../components/Gallery'
import CampusTour from '../components/CampusTour'
import Why from '../components/Why'
import { Reveal } from '../components/ui'

export default function Campus() {
  const { t } = useTranslation()
  const { content } = useStore()
  return (
    <>
      <PageHero art="shoe" photo="campus" title={t('campus.title')} crumbs={[['/campus', t('nav.campus')]]}>
        <CampusTour />
        <Link className="btn btn--line" to="#dorm">{t('nav.dorm')}</Link>
        <Link className="btn btn--line" to="#life">{t('guide.campus')}</Link>
      </PageHero>
      <Dorms dorms={content.dorms} />
      <section className="sec sec--paper2 sec--flush">
        <div className="wrap">
          <Gallery shots={[
            { name: 'dorm-friends', caption: t('gal.dormFriends'), wide: true, tall: true },
            { name: 'dorm-room', caption: t('gal.dormRoom') },
            { name: 'dorm-chill', caption: t('gal.dormChill') },
          ]} />
        </div>
      </section>
      <section className="sec" id="life">
        <div className="wrap">
          <Reveal><h2 className="sloganh">{t('home.lifeH')}</h2></Reveal>
          <Gallery shots={[
            { name: 'dance', caption: t('gal.dance'), wide: true },
            { name: 'psychology', caption: t('gal.awards') },
            { name: 'concert', caption: t('gal.concert') },
            { name: 'students', caption: t('gal.class') },
            { name: 'roundtable', caption: t('gal.round') },
          ]} />
        </div>
      </section>
      <Why why={content.why} />
    </>
  )
}
