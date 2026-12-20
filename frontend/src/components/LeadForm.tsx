import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { api, ApiError } from '../api'
import { LEVELS, type Level } from '../types'
import { useStore } from '../lib/store'
import { useLang } from '../lib/hooks'
import { burst, originOf } from '../lib/confetti'

export interface LeadPrefill { level: Level; program: string; nonce: number }

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'ok' } | { kind: 'error'; msg: string }

// Тот же формат, что проверяет бэкенд: казахстанский номер, 10–11 цифр.
export function validPhone(v: string) {
  const d = v.replace(/\D/g, '')
  return (d.length === 11 && /^[78]/.test(d)) || (d.length === 10 && d[0] === '7')
}

interface Props {
  /** Начальные значения без прокрутки (страница программы). */
  initial?: { level: Level; program: string }
  /** Подставить значения, прокрутить к форме и поставить фокус. */
  prefill?: LeadPrefill | null
}

export default function LeadForm({ initial, prefill }: Props) {
  const { t } = useTranslation()
  const { lang, tr } = useLang()
  const { content, score, hasScore } = useStore()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [level, setLevel] = useState<Level>(initial?.level ?? 'bachelor')
  const [program, setProgram] = useState(initial?.program ?? '')
  const [withScore, setWithScore] = useState(false)
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [touched, setTouched] = useState(false)
  const [state, setState] = useState<State>({ kind: 'idle' })
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!prefill) return
    setLevel(prefill.level)
    setProgram(prefill.program)
    setState({ kind: 'idle' })
    document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const id = setTimeout(() => document.getElementById('lead-name')?.focus({ preventScroll: true }), 600)
    return () => clearTimeout(id)
  }, [prefill])

  const nameErr = touched && name.trim().length < 2
  const phoneErr = touched && !validPhone(phone)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (name.trim().length < 2 || !validPhone(phone)) return
    setState({ kind: 'sending' })
    try {
      await api.createLead({
        name: name.trim(), phone, level, lang,
        program: program || undefined,
        score: level === 'bachelor' && hasScore && withScore ? score : undefined,
        message: message.trim() || undefined,
        website: website || undefined,
      })
      setState({ kind: 'ok' })
      burst(originOf(form.current))
      setName(''); setPhone(''); setMessage(''); setTouched(false)
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0
      setState({ kind: 'error', msg: t(status === 429 ? 'lead.err429' : status === 422 ? 'lead.err422' : 'lead.errNet') })
    }
  }

  return (
    <div className="leadwrap" id="apply">
      <AnimatePresence mode="wait" initial={false}>
        {state.kind === 'ok' ? (
          <motion.div key="ok" className="leadf leadf--ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} role="status">
            <svg viewBox="0 0 52 52" className="leadf__check" aria-hidden="true">
              <motion.circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
              <motion.path d="M15 27l7 7 15-16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.4, duration: 0.35 }} />
            </svg>
            <h3>{t('lead.okTitle')}</h3>
            <p>{t('lead.okText')}</p>
            <button type="button" className="btn btn--ghost-dark" onClick={() => setState({ kind: 'idle' })}>{t('lead.again')}</button>
          </motion.div>
        ) : (
          <motion.form key="form" ref={form} className="leadf" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <h3>{t('lead.title')}</h3>
            <p className="leadf__sub">{t('lead.sub')}</p>

            <div className="leadf__grid">
              <Field id="lead-name" label={t('lead.name')} error={nameErr ? t('lead.nameErr') : ''}>
                <input id="lead-name" value={name} onChange={e => setName(e.target.value)} autoComplete="name" maxLength={80} aria-invalid={nameErr} />
              </Field>
              <Field id="lead-phone" label={t('lead.phone')} error={phoneErr ? t('lead.phoneErr') : ''}>
                <input id="lead-phone" type="tel" inputMode="tel" placeholder="+7 7__ ___ __ __" value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" maxLength={24} aria-invalid={phoneErr} />
              </Field>
              <Field id="lead-level" label={t('lead.level')}>
                <select id="lead-level" value={level} onChange={e => { setLevel(e.target.value as Level); setProgram('') }}>
                  {LEVELS.map(l => <option key={l} value={l}>{t('tab.' + l)}</option>)}
                </select>
              </Field>
              <Field id="lead-program" label={t('lead.program')}>
                <select id="lead-program" value={program} onChange={e => setProgram(e.target.value)}>
                  <option value="">{t('lead.programAny')}</option>
                  {content.programs[level].map((p, i) => {
                    const v = (p.code ? p.code + ' ' : '') + p.name.ru
                    return <option key={i} value={v}>{tr(p.name)}{p.code ? ` (${p.code})` : ''}</option>
                  })}
                </select>
              </Field>
              <Field id="lead-msg" label={t('lead.message')} wide>
                <textarea id="lead-msg" rows={3} value={message} onChange={e => setMessage(e.target.value)} maxLength={1000} />
              </Field>
            </div>

            {level === 'bachelor' && hasScore && (
              <label className="toggle toggle--light leadf__score">
                <input type="checkbox" checked={withScore} onChange={e => setWithScore(e.target.checked)} />
                <span className="toggle__ui" aria-hidden="true" />
                <span>{t('lead.withScore', { n: score })}</span>
              </label>
            )}

            {/* ловушка для ботов */}
            <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={e => setWebsite(e.target.value)} name="website" />

            <AnimatePresence>
              {state.kind === 'error' && (
                <motion.p className="leadf__err" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>{state.msg}</motion.p>
              )}
            </AnimatePresence>

            <motion.button type="submit" className="btn btn--gold btn--lg" disabled={state.kind === 'sending'} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              {state.kind === 'sending' ? <span className="spinner" aria-hidden="true" /> : null}
              {t(state.kind === 'sending' ? 'lead.sending' : 'lead.send')}
            </motion.button>
            <p className="leadf__legal">{t('lead.legal')}</p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}

function Field({ id, label, error, wide, children }: { id: string; label: string; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={'field' + (wide ? ' field--wide' : '') + (error ? ' has-err' : '')}>
      <label htmlFor={id}>{label}</label>
      {children}
      <AnimatePresence>{error && <motion.small initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{error}</motion.small>}</AnimatePresence>
    </div>
  )
}
