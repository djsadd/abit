export type Lang = 'ru' | 'kk' | 'en'
export type I18n = Record<Lang, string>
export type Level = 'bachelor' | 'master' | 'phd' | 'mba'
export const LEVELS: Level[] = ['bachelor', 'master', 'phd', 'mba']

export interface Program {
  slug: string
  code: string | null
  field: string
  name: I18n
  price: number | null
  grant: number | null
  paid: number | null
}

export interface Rules {
  rector_min: number
  altyn_min: number
  paid_min: number
  paid_min_law: number
  max_score: number
}

export interface TextItem { title: I18n; text: I18n }

export interface Content {
  new_year: boolean
  fields: Record<string, { color: string; name: I18n }>
  programs: Record<Level, Program[]>
  rules: Rules
  facts: { value: I18n; label: I18n }[]
  steps: (TextItem & { date: I18n })[]
  grants: (TextItem & { value: I18n })[]
  docs: { grant: { id: string; text: I18n }[]; enroll: { id: string; text: I18n }[]; rules_url: string }
  dorms: (TextItem & { price: string; share: number; phone: string })[]
  why: TextItem[]
  contacts: {
    address: I18n
    hours: I18n
    email: string
    groups: { title: I18n; phones: string[] }[]
    links: Record<'telegram' | 'instagram' | 'youtube' | 'facebook' | 'zoom' | 'map' | 'site', string>
  }
  quiz: { q: I18n; answers: { text: I18n; fields: string[] }[] }[]
}

export interface LeadIn {
  name: string
  phone: string
  level: Level
  program?: string
  score?: number
  message?: string
  lang: Lang
  website?: string
}

export type LeadStatus = 'new' | 'in_progress' | 'done'

export interface Lead extends Omit<LeadIn, 'website'> {
  id: number
  created_at: string
  status: LeadStatus
}

export interface ProgFilter {
  level: Level
  field: string
  q: string
  mine: boolean
}
