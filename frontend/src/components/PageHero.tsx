import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Photo, type PhotoName } from '../lib/photos'

interface Props {
  photo: PhotoName
  title: string
  slogan?: string
  crumbs?: [string, string][]
  children?: ReactNode
  tall?: boolean
}

export default function PageHero({ photo, title, slogan, crumbs, children }: Props) {
  const { t } = useTranslation()
  return (
    <section className="phero">
      <div className="wrap">
        {crumbs && (
          <nav className="crumbs" aria-label="breadcrumbs">
            <Link to="/">{t('nav.home')}</Link>
            {crumbs.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
          </nav>
        )}
        <div className="phero__in">
          <div className="phero__text">
            <h1>{title}</h1>
            {slogan && <p className="phero__slogan">{slogan}</p>}
            {children && <div className="phero__extra">{children}</div>}
          </div>
          <figure className="phero__photo" aria-hidden="true">
            <Photo name={photo} fetchPriority="high" loading="eager" sizes="(max-width: 760px) 40vw, 280px" />
          </figure>
        </div>
      </div>
    </section>
  )
}
