import { Link } from 'react-router'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'

export default function NotFound() {
  const { t } = useTranslation()
  return (
    <section className="nf">
      <motion.b initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>404</motion.b>
      <p>{t('nf.text')}</p>
      <Link className="btn btn--gold btn--lg" to="/">{t('nf.home')}</Link>
    </section>
  )
}
