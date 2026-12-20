import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import art from '../assets/preroll.svg?raw'
import { PREROLL_KEY, shouldPlayPreroll } from '../lib/preroll'
import '../preroll.css'

/** Сколько заставка стоит на экране, прежде чем уехать вверх. */
const HOLD_MS = 2900
/** Уход вверх длится 0,6 с; дольше ждать animationend не стоит. */
const LEAVE_MAX_MS = 900

type Phase = 'off' | 'on' | 'leaving'

function initialPhase(pathname: string, search: string): Phase {
  let seen = false
  try { seen = sessionStorage.getItem(PREROLL_KEY) === '1' } catch { /* приватный режим */ }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return shouldPlayPreroll({ pathname, search, seen, reducedMotion }) ? 'on' : 'off'
}

/** Заставка: логотип TAU собирается из частей, рядом воет волк. Один раз за сеанс. */
export default function Preroll() {
  const { t } = useTranslation()
  const { pathname, search } = useLocation()
  const [phase, setPhase] = useState<Phase>(() => initialPhase(pathname, search))
  const active = phase !== 'off'

  useEffect(() => {
    if (!active) return
    try { sessionStorage.setItem(PREROLL_KEY, '1') } catch { /* приватный режим */ }
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPhase('leaving') }
    window.addEventListener('keydown', onKey)
    return () => { root.style.overflow = overflow; window.removeEventListener('keydown', onKey) }
  }, [active])

  useEffect(() => {
    if (phase === 'off') return
    // Из «leaving» убираем и без animationend: его не будет, если анимации выключены посреди заставки.
    const timer = phase === 'on'
      ? window.setTimeout(() => setPhase('leaving'), HOLD_MS)
      : window.setTimeout(() => setPhase('off'), LEAVE_MAX_MS)
    return () => window.clearTimeout(timer)
  }, [phase])

  if (!active) return null

  return (
    <div className={phase === 'leaving' ? 'preroll is-leaving' : 'preroll'}
      onAnimationEnd={e => { if (e.target === e.currentTarget && e.animationName === 'preroll-leave') setPhase('off') }}>
      <div className="preroll__art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
      <p className="preroll__cap">{t('preroll.caption')}</p>
      <button type="button" className="preroll__skip" onClick={() => setPhase('leaving')}>{t('preroll.skip')}</button>
    </div>
  )
}
