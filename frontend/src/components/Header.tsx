import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useLang } from '../lib/hooks'
import { useStore } from '../lib/store'
import { LEVELS } from '../types'
import Icon from './Icon'

export const NAV = [
  ['/programs/bachelor', 'nav.programs'],
  ['/admission', 'nav.admission'],
  ['/grants', 'nav.grants'],
  ['/campus', 'nav.campus'],
  ['/contacts', 'nav.contacts'],
  ['/calculator', 'nav.calc'],
  ['/quiz', 'guide.quiz'],
] as const

export function Logo() {
  return (
    <svg className="wordmark" viewBox="0 0 104 38" fill="currentColor" aria-label="TAU" role="img">
      <path d="M0 1H34V9H22V37H12V9H0ZM26 37 43 1H53L70 37H59L48 12 37 37ZM68 1H78V21Q78 29 86 29T94 21V1H104V22Q104 38 86 38T68 22Z" />
    </svg>
  )
}

export default function Header() {
  const { t, i18n } = useTranslation()
  const { lang } = useLang()
  const { content } = useStore()
  const location = useLocation()
  const [menu, setMenu] = useState('')
  const header = useRef<HTMLElement>(null)
  const toggle = (id: string) => setMenu(menu === id ? '' : id)

  useEffect(() => setMenu(''), [location])
  useEffect(() => {
    if (!menu) return
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setMenu('')
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        header.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus()
        setMenu('')
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])

  const groups = [
    LEVELS.map(l => [`/programs/${l}`, 'tab.' + l]),
    [['/admission', 'nav.steps'], ['/admission#docs', 'nav.docs'], ...NAV.slice(5)],
  ]
  return (
    <header className="mast" ref={header}>
      <div className="wrap mast__in">
        <Link className="brand" to="/">
          <Logo /><span className="brand__name">Turan-Astana<small>University</small></span>
        </Link>
        <nav className="mast__nav" aria-label={t('nav.menu')}>
          {NAV.slice(0, 5).map(([to, key], i) => groups[i] ? (
            <div className="dropdown" key={key}>
              <button aria-expanded={menu === key} onClick={() => toggle(key)}
                className={location.pathname.startsWith(i === 0 ? '/program' : to) ? 'active' : ''}>
                {t(key)} <Icon name="down" size={15} />
              </button>
              {menu === key && <div className="flyout">
                {groups[i].map(([url, title]) => <Link key={url} to={url}>{t(title)}</Link>)}
              </div>}
            </div>
          ) : <NavLink key={key} to={to}>{t(key)}</NavLink>)}
        </nav>
        <div className="mast__actions">
          <label className="language">
            <Icon name="globe" size={19} />{lang === 'kk' ? 'ҚАЗ' : lang.toUpperCase()}<Icon name="down" size={14} />
            <select aria-label="Language" value={lang} onChange={e => i18n.changeLanguage(e.target.value)}>
              <option value="ru">Русский</option><option value="kk">Қазақша</option><option value="en">English</option>
            </select>
          </label>
          <Link className="btn btn--wine mast__cta" to="/contacts#apply">{t('guide.consult')} <Icon name="diagonal" size={17} /></Link>
          <button className="mobile-toggle" aria-label={t('nav.menu')} aria-expanded={menu === 'mobile'} onClick={() => toggle('mobile')}>
            <Icon name={menu === 'mobile' ? 'close' : 'menu'} size={25} />
          </button>
        </div>
        {menu === 'mobile' && <nav className="flyout mobile-nav" aria-label={t('nav.menu')}>
          {NAV.map(([url, key]) => <Link to={url} key={url}>{t(key)} <Icon name="arrow" size={18} /></Link>)}
          <Link to="/contacts#apply">{t('hero.consult')} <Icon name="diagonal" /></Link>
          <a href={content.contacts.links.site} target="_blank" rel="noopener">{t('foot.official')} <Icon name="diagonal" /></a>
        </nav>}
      </div>
    </header>
  )
}
