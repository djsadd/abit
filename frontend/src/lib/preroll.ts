/** Ключ в sessionStorage: заставка уже показана в этой вкладке. */
export const PREROLL_KEY = 'tau-preroll'

/** Показывать ли заставку: один раз за сеанс, ?intro — повтор, без админки и без анимации по настройке системы. */
export function shouldPlayPreroll(o: { pathname: string; search: string; seen: boolean; reducedMotion: boolean }): boolean {
  if (o.reducedMotion || o.pathname.startsWith('/admin')) return false
  return !o.seen || new URLSearchParams(o.search).has('intro')
}
