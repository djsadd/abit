import { createContext, useContext, type ReactNode } from 'react'
import type { Content, Level, Program } from '../types'
import { useLocalStorage } from './hooks'

interface Store {
  saved: string[]
  toggleSaved: (url: string) => void
  content: Content
  score: number
  hasScore: boolean
  setScore: (n: number) => void
  altyn: boolean
  setAltyn: (b: boolean) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ content, children }: { content: Content; children: ReactNode }) {
  const [savedScore, setScore] = useLocalStorage<number | null>('score', null)
  const hasScore = savedScore !== null
  const score = savedScore ?? 95
  const [altyn, setAltyn] = useLocalStorage('altyn', false)
  const [saved, setSaved] = useLocalStorage<string[]>('savedPrograms', [])
  const toggleSaved = (url: string) => setSaved(prev => prev.includes(url) ? prev.filter(x => x !== url) : [...prev, url])
  return <Ctx.Provider value={{ saved, toggleSaved, content, score, hasScore, setScore, altyn, setAltyn }}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}

export function findProgram(content: Content, level: string | undefined, slug: string | undefined): Program | undefined {
  if (!level || !(level in content.programs)) return undefined
  return content.programs[level as Level].find(p => p.slug === slug)
}

export const programUrl = (level: Level, p: Program) => `/program/${level}/${p.slug}`
