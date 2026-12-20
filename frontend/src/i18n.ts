import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ru from './locales/ru.json'
import kk from './locales/kk.json'
import en from './locales/en.json'

const LANGS = ['ru', 'kk', 'en']

function initialLang(): string {
  const fromUrl = new URLSearchParams(location.search).get('lang')
  if (fromUrl && LANGS.includes(fromUrl)) return fromUrl
  try {
    const saved = localStorage.getItem('tau.lang')
    if (saved && LANGS.includes(saved)) return saved
  } catch { /* ignore */ }
  const nav = navigator.language.slice(0, 2)
  return nav === 'kk' ? 'kk' : nav === 'en' ? 'en' : 'ru'
}

i18n.use(initReactI18next).init({
  resources: { ru: { t: ru }, kk: { t: kk }, en: { t: en } },
  defaultNS: 't',
  lng: initialLang(),
  fallbackLng: 'ru',
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', lng => {
  document.documentElement.lang = lng
  document.title = i18n.t('meta.title')
  try { localStorage.setItem('tau.lang', lng) } catch { /* ignore */ }
})
document.documentElement.lang = i18n.language
document.title = i18n.t('meta.title')

export default i18n
