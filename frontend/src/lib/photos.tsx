import type { ImgHTMLAttributes } from 'react'

/** Фотографии TAU. Ширина указана после учёта ориентации исходного кадра. */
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

const widths: Record<PhotoName, number[]> = {
  'hero-stairs': [800, 1600],
  campus: [800, 1600],
  class: [800, 1600, 2560],
  lecture: [800, 1600],
  library: [800, 1280],
  students: [800, 1600, 1920],
  'dorm-friends': [800, 1600, 2560],
  'dorm-room': [800, 1600, 2560],
  'dorm-chill': [800, 1600, 2560],
  dance: [800, 1280],
  concert: [800, 1280],
  psychology: [800, 960],
  awards: [800, 1600, 2560],
  'it-lab': [800, 1600, 1920],
  roundtable: [800, 1600, 1920],
}

function source(name: PhotoName, width: number) {
  const suffix = width === 800 ? '-sm' : width > 1600 ? '-hd' : ''
  return `/photos/${name}${suffix}.webp`
}

export const photoUrl = (name: PhotoName) => source(name, Math.max(...widths[name]))

export function Photo({ name, sizes = '100vw', alt = '', ...rest }: { name: PhotoName; sizes?: string } & ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src={source(name, widths[name][1])}
      srcSet={widths[name].map(w => `${source(name, w)} ${w}w`).join(', ')}
      sizes={sizes}
      alt={alt}
      loading="lazy"
      decoding="async"
      {...rest}
    />
  )
}
