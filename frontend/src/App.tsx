import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { api } from './api'
import type { Content } from './types'
import { StoreProvider } from './lib/store'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Holiday from './components/Holiday'

const Catalog = lazy(() => import('./pages/Catalog'))
const ProgramPage = lazy(() => import('./pages/ProgramPage'))
const CalculatorPage = lazy(() => import('./pages/CalculatorPage'))
const Admission = lazy(() => import('./pages/Admission'))
const GrantsPage = lazy(() => import('./pages/GrantsPage'))
const Campus = lazy(() => import('./pages/Campus'))
const QuizPage = lazy(() => import('./pages/QuizPage'))
const ContactsPage = lazy(() => import('./pages/ContactsPage'))
const NotFound = lazy(() => import('./pages/NotFound'))

/** При смене страницы — наверх, при #якоре — к нужному блоку. */
function ScrollManager({ pathname, hash }: { pathname: string; hash: string }) {
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

export default function App() {
  const { t } = useTranslation()
  const location = useLocation()
  useEffect(() => {
    document.title = t('meta.title')
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
  }, [t])
  const [content, setContent] = useState<Content | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    setFailed(false)
    api.content().then(setContent).catch(() => setFailed(true))
  }, [])
  useEffect(load, [load])

  if (!content) {
    return (
      <div className="loader" role="status">
        {failed ? (
          <div className="loader__err">
            <p>{t('app.loadErr')}</p>
            <button className="btn btn--gold" onClick={load}>{t('app.retry')}</button>
          </div>
        ) : (
          <>
            <motion.span className="loader__sun" animate={{ scale: [0.6, 1, 0.6] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }} />
            <span className="sr">{t('app.loading')}</span>
          </>
        )}
      </div>
    )
  }

  return (
    <StoreProvider content={content}>
      <a className="skip" href="#main">{t('app.skip')}</a>
      <Header />
      <Holiday initial={content.new_year} />
      <AnimatePresence mode="wait">
        <motion.main id="main" key={location.pathname}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}>
          <Suspense fallback={<div className="loader" role="status">{t('app.loading')}</div>}>
            <ScrollManager key={location.pathname === '/' ? location.key : location.pathname} pathname={location.pathname} hash={location.hash} />
            <Routes location={location}>
              <Route index element={<Home />} />
              <Route path="abit" element={<Navigate to={{ pathname: '/', search: location.search, hash: location.hash }} replace />} />
              <Route path="programs" element={<Navigate to="/programs/bachelor" replace />} />
              <Route path="programs/:level" element={<Catalog />} />
              <Route path="program/:level/:slug" element={<ProgramPage />} />
              <Route path="calculator" element={<CalculatorPage />} />
              <Route path="admission" element={<Admission />} />
              <Route path="grants" element={<GrantsPage />} />
              <Route path="campus" element={<Campus />} />
              <Route path="quiz" element={<QuizPage />} />
              <Route path="contacts" element={<ContactsPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
    </StoreProvider>
  )
}
