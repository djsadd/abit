import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { I18n, Lang } from '../types'

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem('tau.' + key)
      return raw === null ? initial : (JSON.parse(raw) as T)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { localStorage.setItem('tau.' + key, JSON.stringify(value)) } catch { /* приватный режим */ }
  }, [key, value])
  return [value, setValue] as const
}

/** Текущий язык и функция для выбора перевода из объекта {ru, kk, en}. */
export function useLang() {
  const { i18n } = useTranslation()
  const lang = (['ru', 'kk', 'en'].includes(i18n.language) ? i18n.language : 'ru') as Lang
  const tr = (s: I18n) => s[lang] ?? s.ru
  return { lang, tr }
}
