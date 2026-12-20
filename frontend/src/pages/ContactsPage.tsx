import { useMemo } from 'react'
import { useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import PageHero from '../components/PageHero'
import Contacts from '../components/Contacts'
import type { LeadPrefill } from '../components/LeadForm'

export default function ContactsPage() {
  const { t } = useTranslation()
  const { state } = useLocation()
  const prefill = useMemo<LeadPrefill | null>(() => (state?.program ? { level: state.level ?? 'bachelor', program: state.program, nonce: Date.now() } : null), [state])
  return (
    <>
      <PageHero art="phone" title={t('c.title')} crumbs={[['/contacts', t('nav.contacts')]]} />
      <Contacts prefill={prefill} />
    </>
  )
}
