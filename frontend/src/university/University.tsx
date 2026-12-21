import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import CampusTour from '../components/CampusTour'
import Facts from '../components/Facts'
import Icon from '../components/Icon'
import ProgramFinder from '../components/ProgramFinder'
import { useLang } from '../lib/hooks'
import { Photo } from '../lib/photos'
import { useStore } from '../lib/store'
import { resources, services, stories } from './content'
import Poster from './Poster'
import './university.css'

function QuickLinks() {
  const { t } = useTranslation()
  return (
    <nav className="uni-strip" aria-label={t('uni.services')}>
      <div className="wrap">
        {services.map(([url, key, icon]) =>
          <a key={url} href={url} target="_blank" rel="noopener">
            <Icon name={icon} size={23} />{t(key)} <Icon name="diagonal" size={16} />
          </a>
        )}
        <CampusTour />
      </div>
    </nav>
  )
}

function News() {
  const { t } = useTranslation()
  const { lang } = useLang()
  const dates = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <section id="news" className="wrap uni-section">
      <div className="section-row">
        <h2>{t('uni.headlines')}</h2>
        <a href="https://tau-edu.kz/news" target="_blank" rel="noopener">{t('uni.allNews')} <Icon name="diagonal" /></a>
      </div>
      <div className="uni-news">
        {stories.map(({ date, title, photo, slug }) =>
          <a key={slug} href={'https://tau-edu.kz/news?slug=' + slug} target="_blank" rel="noopener">
            <div><Photo name={photo} sizes="(max-width: 760px) 100vw, 33vw" /></div>
            <time dateTime={date}>{dates.format(new Date(date + 'T12:00:00'))}</time>
            <h3>{t(title)} <Icon name="diagonal" /></h3>
          </a>
        )}
      </div>
    </section>
  )
}

function ResourceList({ group }: { group: keyof typeof resources }) {
  const { t } = useTranslation()
  return (
    <div className="uni-list">
      {resources[group].map(([url, key]) => url.startsWith('/') ?
        <Link key={url} to={url}>{t(key)} <Icon name="arrow" /></Link> :
        <a key={url} href={url} target="_blank" rel="noopener">{t(key)} <Icon name="diagonal" /></a>
      )}
    </div>
  )
}

export default function University() {
  const { t } = useTranslation()
  const { tr } = useLang()
  const { content: { contacts, facts } } = useStore()
  return (
    <>
      <Poster />
      <QuickLinks />
      <News />
      <section className="uni-about" id="about">
        <div className="wrap uni-section uni-columns">
          <div>
            <h2>{t('uni.aboutTitle')}</h2>
            <p>{t('uni.overview')}</p>
          </div>
          <ResourceList group="about" />
        </div>
        <Facts facts={facts} />
      </section>
      <ProgramFinder />
      <section className="uni-students" id="students">
        <div className="wrap uni-section uni-columns">
          <div>
            <h2>{t('uni.students')}</h2>
            <Photo name="students" sizes="(max-width: 760px) 100vw, 45vw" />
          </div>
          <ResourceList group="students" />
        </div>
      </section>
      <div className="wrap uni-section uni-columns">
        <section id="science">
          <h2>{t('uni.science')}</h2>
          <ResourceList group="science" />
        </section>
        <section id="international">
          <h2>{t('uni.international')}</h2>
          <ResourceList group="international" />
        </section>
      </div>
      <section className="uni-contacts" id="contacts">
        <div className="wrap uni-section uni-columns">
          <div>
            <h2>{t('nav.contacts')}</h2>
            <a href={contacts.links.map} target="_blank" rel="noopener">{tr(contacts.address)} <Icon name="pin" /></a>
            <a href="mailto:info@tau-edu.kz">info@tau-edu.kz</a>
          </div>
          <div>
            <h3>{tr(contacts.groups[0].title)}</h3>
            {contacts.groups[0].phones.slice(0, 2).map(phone =>
              <a key={phone} href={'tel:' + phone.replaceAll(' ', '')}>{phone}</a>
            )}
            <Link to="/contacts#apply">{t('nav.apply')} <Icon name="arrow" /></Link>
          </div>
        </div>
      </section>
    </>
  )
}
