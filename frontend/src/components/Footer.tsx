import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useLang } from '../lib/hooks'
import { useStore } from '../lib/store'
import { Logo, NAV } from './Header'

export default function Footer() {
  const { t } = useTranslation()
  const { tr } = useLang()
  const c = useStore().content.contacts
  return (
    <footer className="foot">
      <div className="wrap foot__grid">
        <div className="foot__brand">
          <Link className="brand" to="/"><Logo /><span className="brand__name">Turan-Astana<small>University</small></span></Link>
          <p className="foot__slogan">{t('home.slogan')}</p>
        </div>
        <nav className="foot__nav">
          {NAV.map(([to, key]) => <Link key={to} to={to}>{t(key)}</Link>)}
        </nav>
        <div className="foot__contacts">
          <a href={'tel:' + c.groups[0].phones[0].replace(/\s/g, '')}>{c.groups[0].phones[0]}</a>
          <a href={'mailto:' + c.email}>{c.email}</a>
          <span>{tr(c.address)}</span>
        </div>
        <div className="foot__social">
          <a href={c.links.instagram} target="_blank" rel="noopener">Instagram</a>
          <a href={c.links.telegram} target="_blank" rel="noopener">Telegram</a>
          <a href={c.links.youtube} target="_blank" rel="noopener">YouTube</a>
          <a href={c.links.facebook} target="_blank" rel="noopener">Facebook</a>
        </div>
      </div>
      <div className="wrap foot__note">
        <p>{t('foot')}</p>
        <a href={c.links.site} target="_blank" rel="noopener">{t('foot.official')}: tau-edu.kz</a>
      </div>
    </footer>
  )
}
