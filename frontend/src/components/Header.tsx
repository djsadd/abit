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

function ScrollPulse() {
  const line = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (CSS.supports('animation-timeline: scroll(root)')) return
    const update = () => {
      const range = document.documentElement.scrollHeight - window.innerHeight
      const progress = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0
      line.current?.style.setProperty('transform', `translateX(${(progress - 1) * 100}%)`)
    }
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  const beat = 'M0 14H9L14 9L19 20L26 3L33 25L39 11L43 14H55'
  return (
    <div className="scroll-pulse" aria-hidden="true">
      <div ref={line}>
        <svg width="56" height="28" viewBox="0 0 56 28" fill="none" strokeLinejoin="round">
          <path d={beat} stroke="var(--lead)" strokeWidth="6" />
          <path d={beat} stroke="var(--lime)" strokeWidth="3" />
        </svg>
      </div>
    </div>
  )
}

export default function Header() {
  const { t } = useTranslation()
  const { content } = useStore()
  return (
    <>
      <div className="university-bar">
        <div className="wrap">
          <a href={content.contacts.links.site} target="_blank" rel="noopener">
            {t('nav.official')}
            <span>tau-edu.kz <Icon name="diagonal" size={16} /></span>
          </a>
        </div>
      </div>
      <MainNav />
    </>
  )
}

function MainNav() {
  const { t, i18n } = useTranslation()
  const { lang } = useLang()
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
          <img className="wordmark" src="/tau-burgundy.png" alt="TAU" />
          <span className="brand__name">Turan-Astana<small>University</small></span>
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
        </nav>}
      </div>
      <ScrollPulse />
    </header>
  )
}
