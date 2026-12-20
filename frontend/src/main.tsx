import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import { MotionConfig } from 'motion/react'
import './i18n'
import './styles.css'
import './admissions.css'
import './inside.css'
import App from './App'
import Preroll from './components/Preroll'

const Admin = lazy(() => import('./components/Admin'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Preroll />
        <Routes>
          <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
          <Route path="/*" element={<App />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
