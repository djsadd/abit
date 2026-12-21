import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { api, ApiError } from '../api'
import type { Lead, LeadStatus } from '../types'

const STATUSES: LeadStatus[] = ['new', 'in_progress', 'done']

function HolidaySwitch({ token }: { token: string }) {
  const { t } = useTranslation()
  const [enabled, setEnabled] = useState<boolean>()
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api.holiday().then(data => setEnabled(data.new_year)).catch(() => setFailed(true))
  }, [])

  async function toggle() {
    setSaving(true)
    setFailed(false)
    try {
      const result = await api.setHoliday(token, !enabled)
      setEnabled(result.new_year)
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-holiday">
      <div>
        <h2 id="holiday-label">{t('adm.holiday')}</h2>
        <p>{t('adm.holidayHint')}</p>
        {failed && <p className="leadf__err" role="alert">{t('adm.holidayError')}</p>}
      </div>
      {enabled !== undefined && <button type="button" role="switch" aria-checked={enabled}
        aria-labelledby="holiday-label" onClick={toggle} disabled={saving}>
        {saving ? <span className="spinner" /> : t(enabled ? 'adm.on' : 'adm.off')}
        <span className="admin-switch" />
      </button>}
    </section>
  )
}

function csv(rows: Lead[]) {
  const cols: (keyof Lead)[] = ['id', 'created_at', 'name', 'phone', 'level', 'program', 'score', 'message', 'lang', 'status']
  const esc = (v: unknown) => '"' + String(v ?? '').replace(/"/g, '""') + '"'
  return '\uFEFF' + [cols.join(';'), ...rows.map(r => cols.map(c => esc(r[c])).join(';'))].join('\n')
}

export default function Admin() {
  const { t } = useTranslation()
  const [token, setToken] = useState(() => sessionStorage.getItem('tau.admin') ?? '')
  const [input, setInput] = useState('')
  const [rows, setRows] = useState<Lead[]>([])
  const [filter, setFilter] = useState<LeadStatus | ''>('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true); setError('')
    try {
      setRows(await api.leads(token, filter || undefined))
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) { sessionStorage.removeItem('tau.admin'); setToken(''); setError(t('adm.badToken')) }
      else if (e instanceof ApiError && e.status === 503) setError(t('adm.disabled'))
      else setError(t('lead.errNet'))
    } finally { setLoading(false) }
  }, [token, filter, t])

  useEffect(() => { load() }, [load])

  async function changeStatus(id: number, status: LeadStatus) {
    const updated = await api.setStatus(token, id, status)
    setRows(rs => rs.map(r => (r.id === id ? updated : r)).filter(r => !filter || r.status === filter))
  }

  function exportCsv() {
    const url = URL.createObjectURL(new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `leads-${new Date().toLocaleDateString('sv')}.csv` })
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!token) {
    const login = (e: FormEvent) => { e.preventDefault(); sessionStorage.setItem('tau.admin', input); setToken(input) }
    return (
      <main className="admin admin--login">
        <form className="leadf" onSubmit={login}>
          <h3>{t('adm.title')}</h3>
          <div className="field"><label htmlFor="tok">{t('adm.token')}</label><input id="tok" type="password" value={input} onChange={e => setInput(e.target.value)} autoFocus /></div>
          {error && <p className="leadf__err" role="alert">{error}</p>}
          <button className="btn btn--gold" type="submit">{t('adm.login')}</button>
        </form>
      </main>
    )
  }

  return (
    <main className="admin">
      <header className="admin__head">
        <h1>{t('adm.title')}</h1>
        <div className="admin__tools">
          <select value={filter} onChange={e => setFilter(e.target.value as LeadStatus | '')} aria-label={t('adm.filter')}>
            <option value="">{t('adm.all')}</option>
            {STATUSES.map(s => <option key={s} value={s}>{t('adm.s.' + s)}</option>)}
          </select>
          <button className="btn btn--line" onClick={load} disabled={loading}>{t('adm.refresh')}</button>
          <button className="btn btn--gold" onClick={exportCsv} disabled={!rows.length}>CSV</button>
          <button className="btn btn--line" onClick={() => { sessionStorage.removeItem('tau.admin'); setToken('') }}>{t('adm.logout')}</button>
        </div>
      </header>
      {error && <p className="leadf__err" role="alert">{error}</p>}
      {!loading && !error && <HolidaySwitch token={token} />}
      <p className="admin__count">{t('adm.count', { n: rows.length })}</p>
      <div className="admin__table">
        <table>
          <thead><tr>
            <th>#</th><th>{t('adm.date')}</th><th>{t('lead.name')}</th><th>{t('lead.phone')}</th><th>{t('lead.program')}</th><th>{t('adm.score')}</th><th>{t('lead.message')}</th><th>{t('adm.status')}</th>
          </tr></thead>
          <tbody>
            <AnimatePresence initial={false}>
              {rows.map(r => (
                <motion.tr key={r.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={'st-' + r.status}>
                  <td>{r.id}</td>
                  <td>{new Date(r.created_at).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td>{r.name} <small>{r.lang.toUpperCase()}</small></td>
                  <td><a href={'tel:' + r.phone}>{r.phone}</a></td>
                  <td>{t('tab.' + r.level)}{r.program ? <small>{r.program}</small> : null}</td>
                  <td>{r.score ?? '—'}</td>
                  <td className="admin__msg">{r.message ?? ''}</td>
                  <td>
                    <select value={r.status} onChange={e => changeStatus(r.id, e.target.value as LeadStatus)} aria-label={t('adm.status')}>
                      {STATUSES.map(s => <option key={s} value={s}>{t('adm.s.' + s)}</option>)}
                    </select>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
        {!rows.length && !loading && <p className="empty">{t('adm.empty')}</p>}
      </div>
    </main>
  )
}
