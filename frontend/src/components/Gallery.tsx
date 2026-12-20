import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Photo, photoUrl, type PhotoName } from '../lib/photos'

export interface Shot { name: PhotoName; caption: string; wide?: boolean; tall?: boolean }

// Учитываем ширину двух колонок, кадрирование по высоте и увеличение при наведении.
function gallerySizes(shot: Shot, lastEven: boolean) {
  const tablet = shot.wide || lastEven ? '100vw' : '50vw'
  const desktop = shot.wide ? 'clamp(820px, 65vw, 960px)' : 'min(34vw, 480px)'
  const minWidth = shot.name === 'library' ? 720 : 380
  return `(max-width: 620px) max(${minWidth}px, 100vw), (max-width: 960px) max(${minWidth}px, ${tablet}), max(${minWidth}px, ${desktop})`
}

/** Мозаика фото; по клику — полноэкранный просмотр со стрелками. */
export default function Gallery({ shots }: { shots: Shot[] }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    if (open === null) return
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen(i => (i! + 1) % shots.length)
      if (e.key === 'ArrowLeft') setOpen(i => (i! - 1 + shots.length) % shots.length)
    }
    addEventListener('keydown', on)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', on); document.body.style.overflow = '' }
  }, [open, shots.length])

  return (
    <>
      <ul className="gallery">
        {shots.map((s, i) => (
          <li key={s.name} className={(s.wide ? 'is-wide ' : '') + (s.tall ? 'is-tall' : '')}>
            <button type="button" onClick={() => setOpen(i)} aria-label={s.caption}>
              <span className="gallery__img">
                <Photo name={s.name} sizes={gallerySizes(s, i === shots.length - 1 && shots.length % 2 === 0)} />
              </span>
              <span className="gallery__cap">{s.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {open !== null && (
          <motion.div className="lightbox" role="dialog" aria-modal="true" aria-label={shots[open].caption}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.img key={shots[open].name} src={photoUrl(shots[open].name)} alt={shots[open].caption}
              initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }} onClick={e => e.stopPropagation()} />
            <p className="lightbox__cap">{shots[open].caption}</p>
            <button type="button" className="lightbox__btn lightbox__btn--prev" aria-label={t('gal.prev')} onClick={e => { e.stopPropagation(); setOpen((open - 1 + shots.length) % shots.length) }}>‹</button>
            <button type="button" className="lightbox__btn lightbox__btn--next" aria-label={t('gal.next')} onClick={e => { e.stopPropagation(); setOpen((open + 1) % shots.length) }}>›</button>
            <button type="button" className="lightbox__close" aria-label={t('gal.close')} autoFocus onClick={() => setOpen(null)}>×</button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
