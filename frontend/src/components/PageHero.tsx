import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Photo, type PhotoName } from '../lib/photos'

interface Props {
  art: 'book' | 'cap' | 'folder' | 'shoe' | 'phone' | 'calculator' | 'program'
  photo?: PhotoName
  title: string
  slogan?: string
  crumbs: [string, string][]
  children?: ReactNode
}

export default function PageHero({ art, photo, title, slogan, crumbs, children }: Props) {
  const { t } = useTranslation()
  return (
    <section className={'cover cover--' + art}>
      <div className="wrap cover-grid">
        <div className="cover-copy">
          <nav className="trail" aria-label={t('nav.menu')}>
            <Link to="/">{t('nav.home')}</Link>
            {crumbs.map(([to, label], i) => i === crumbs.length - 1
              ? <span aria-current="page" key={to}>{label}</span>
              : <Link key={to} to={to}>{label}</Link>)}
          </nav>
          <h1>{title}</h1>
          {slogan && <p>{slogan}</p>}
          {children && <div className="cover-actions">{children}</div>}
        </div>
        <div className="cutout" aria-hidden="true">
          <div className="flash" />
          {photo && <Photo name={photo} sizes="350px" loading="eager" />}
          {art !== 'program' && <div className="object" />}
          <svg viewBox="0 0 94 84" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round">
            <path pathLength="1" d="M5 47 30 70 M39 9 52 50 M83 5 75 44" />
          </svg>
          <span>TAU ✳ 27</span>
        </div>
      </div>
    </section>
  )
}
