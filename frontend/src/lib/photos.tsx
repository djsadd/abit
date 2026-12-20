import type { ImgHTMLAttributes } from 'react'

/** Фото с сайта tau-edu.kz, сжатые в WebP: name.webp (1600px) и name-sm.webp (800px). */
export type PhotoName =
  | 'hero-stairs' | 'campus' | 'class' | 'lecture' | 'library' | 'students' | 'dorm-friends' | 'dorm-room'
  | 'dorm-chill' | 'dance' | 'concert' | 'psychology' | 'awards' | 'it-lab' | 'roundtable'

export const FIELD_PHOTO: Record<string, PhotoName> = {
  business: 'class',
  law: 'lecture',
  it: 'it-lab',
  creative: 'dance',
  humanities: 'library',
  service: 'roundtable',
  education: 'psychology',
}

export const LEVEL_PHOTO = { bachelor: 'hero-stairs', master: 'students', phd: 'awards', mba: 'roundtable' } as const

export const photoUrl = (name: PhotoName, small = false) => `/photos/${name}${small ? '-sm' : ''}.webp`

export function Photo({ name, sizes = '100vw', alt = '', ...rest }: { name: PhotoName; sizes?: string } & ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src={photoUrl(name)}
      srcSet={`${photoUrl(name, true)} 800w, ${photoUrl(name)} 1600w`}
      sizes={sizes}
      alt={alt}
      loading="lazy"
      decoding="async"
      {...rest}
    />
  )
}
