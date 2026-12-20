import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useStore } from '../lib/store'
import PageHero from '../components/PageHero'
import Steps from '../components/Steps'
import Docs from '../components/Docs'

export default function Admission() {
  const { t } = useTranslation()
  const { content } = useStore()
  return (
    <>
      <PageHero art="folder" title={t('adm2.title')} slogan={t('steps.lead')} crumbs={[['/admission', t('nav.admission')]]}>
        <Link className="btn btn--gold" to="#docs">{t('d.title')}</Link>
        <Link className="btn btn--line btn--lg" to="/contacts#apply">{t('nav.apply')}</Link>
      </PageHero>
      <Steps steps={content.steps} />
      <Docs docs={content.docs} />
    </>
  )
}
