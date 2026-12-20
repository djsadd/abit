import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { Content } from '../types'
import { useLang, useLocalStorage } from '../lib/hooks'
import { burst, originOf } from '../lib/confetti'
import { SectionHead } from './ui'

export default function Docs({ docs, bare }: { docs: Content['docs']; bare?: boolean }) {
  const { t } = useTranslation()
  const { tr } = useLang()
  // Ключи те же, что в прототипе: g:edu, e:med … — отметки не теряются.
  const [checked, setChecked] = useLocalStorage<Record<string, boolean>>('docs', {})
  const ids = [...docs.grant.map(d => 'g:' + d.id), ...docs.enroll.map(d => 'e:' + d.id)]
  const done = ids.filter(id => checked[id]).length
  const all = done === ids.length
  const meter = useRef<HTMLDivElement>(null)
  const wasAll = useRef(all)

  useEffect(() => {
    if (all && !wasAll.current) burst(originOf(meter.current))
    wasAll.current = all
  }, [all])

  const group = (prefix: string, items: Content['docs']['grant']) => items.map(d => {
    const id = prefix + ':' + d.id
    return (
      <label key={id} className="check">
        <input type="checkbox" checked={!!checked[id]} onChange={e => setChecked({ ...checked, [id]: e.target.checked })} />
        <span className="check__box" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"
              initial={false} animate={{ pathLength: checked[id] ? 1 : 0 }} transition={{ duration: 0.25 }} />
          </svg>
        </span>
        <span>{tr(d.text)}</span>
      </label>
    )
  })

  return (
    <section className={'sec' + (all ? ' is-done' : '')} id="docs">
      <div className="wrap">
        {!bare && <SectionHead title={t('d.title')} lead={t('d.lead')} />}
        <div className="meter" ref={meter}>
          <motion.div className="meter__bar" initial={false} animate={{ width: (done / ids.length) * 100 + '%' }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
        </div>
        <p className="meter__txt" aria-live="polite">{all ? t('d.done') : t('d.progress', { a: done, b: ids.length })}</p>
        <div className="docs">
          <fieldset><legend>{t('d.grantH')}</legend>{group('g', docs.grant)}</fieldset>
          <fieldset><legend>{t('d.enrollH')}</legend>{group('e', docs.enroll)}</fieldset>
        </div>
        <a className="link" href={docs.rules_url} target="_blank" rel="noopener">{t('d.rules')}</a>
      </div>
    </section>
  )
}
