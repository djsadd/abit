import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import Icon from './Icon'

const tourUrl = 'https://tau-edu.kz/3dtur/tau/'

export default function CampusTour() {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)

  return (
    <>
      <button type="button" className="btn btn--gold tour-start" aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal()
          setOpen(true)
        }}>
        <svg width="40" height="26" viewBox="0 0 48 30" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M28 25C38 24 46 21 46 16S36 7 24 7 2 11 2 16s8 8 17 9m-5-6 6 6-7 4" />
          <path d="M9 22a15 15 0 0 1 30 0" />
        </svg>
        {t('tour.start')}
      </button>
      {createPortal(
        <dialog ref={dialog} className="campus-tour" aria-label={t('tour.start')}
          onClose={() => { setOpen(false); setLoaded(false) }}>
          <div className="campus-tour__bar">
            <strong>TAU <span>360°</span></strong>
            <a href={tourUrl} target="_blank" rel="noopener">
              {t('tour.external')} <Icon name="diagonal" size={18} />
            </a>
            <button type="button" aria-label={t('gal.close')} onClick={() => dialog.current?.close()}>
              <Icon name="close" size={24} />
            </button>
          </div>
          {open && <div className="campus-tour__viewer">
            {!loaded && <div role="status"><span className="spinner" />{t('app.loading')}</div>}
            <iframe src={tourUrl} title={t('tour.start')} allowFullScreen
              onLoad={() => setLoaded(true)} />
          </div>}
        </dialog>,
        document.body
      )}
    </>
  )
}
