import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLang } from '../lib/hooks'
import { useStore } from '../lib/store'
import { quizResult } from '../lib/score'
import { burst, originOf } from '../lib/confetti'

const ORDER = ['business', 'law', 'it', 'creative', 'humanities', 'service']

export default function Quiz() {
  const { content } = useStore()
  const { t } = useTranslation()
  const { tr } = useLang()
  const quiz = content.quiz
  const [step, setStep] = useState(-1)
  const [answers, setAnswers] = useState<number[]>([])
  const [dir, setDir] = useState(1)
  const box = useRef<HTMLDivElement>(null)
  const done = step >= quiz.length
  const best = done ? quizResult(answers, quiz, ORDER) : null

  useEffect(() => {
    if (done) burst(originOf(box.current))
    // Фокус на первую кнопку нового шага — для клавиатуры.
    if (step >= 0) requestAnimationFrame(() => box.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true }))
  }, [step, done])

  const go = (s: number) => { setDir(s > step ? 1 : -1); setStep(s) }
  const answer = (i: number) => { const a = [...answers]; a[step] = i; setAnswers(a); go(step + 1) }

  return (
    <section className="sec sec--wine" id="quiz">
      <div className="wrap quiz quiz--solo">
        <div className="quiz__box" ref={box} aria-live="polite">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            {step === -1 && (
              <motion.div key="start" className="quiz__start" exit={{ opacity: 0, scale: 0.95 }}>
                <div className="quiz__dots" aria-hidden="true">
                  {['A', 'B', 'C', 'D', 'E'].map((l, i) => <i key={l} className={i === 1 ? 'is-on' : undefined}>{l}</i>)}
                </div>
                <button type="button" className="btn btn--wine btn--lg" onClick={() => { setAnswers([]); go(0) }}>
                  {t('quiz.start')}
                </button>
              </motion.div>
            )}

            {step >= 0 && !done && (
              <motion.div key={'q' + step} className="qcard" custom={dir}
                initial={{ opacity: 0, x: dir * 60, rotate: dir * 2 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: -dir * 60, rotate: -dir * 2 }}
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}>
                <div className="qcard__top">
                  <span>{t('quiz.q', { i: step + 1, n: quiz.length })}</span>
                  <div className="qcard__prog"><motion.i initial={false} animate={{ width: (step / quiz.length) * 100 + '%' }} /></div>
                </div>
                <h3>{tr(quiz[step].q)}</h3>
                <div className="qcard__ans">
                  {quiz[step].answers.map((a, i) => (
                    <motion.button key={i} type="button" onClick={() => answer(i)}
                      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.05 }}
                      whileTap={{ scale: 0.98 }}>
                      <span className="qbub" aria-hidden="true">{'ABCDE'[i]}</span>
                      <span>{tr(a.text)}</span>
                    </motion.button>
                  ))}
                </div>
                {step > 0 && <button type="button" className="qcard__back" onClick={() => go(step - 1)}>{t('quiz.back')}</button>}
              </motion.div>
            )}

            {done && best && (
              <motion.div key="res" className="qcard qcard--res" style={{ ['--c' as string]: content.fields[best].color }}
                initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
                <span className="qcard__kick">{t('quiz.result')}</span>
                <h3 className="qres">{tr(content.fields[best].name)}</h3>
                <ul className="qres__list">
                  {content.programs.bachelor.filter(p => p.field === best).map((p, i) => (
                    <motion.li key={i} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25 + i * 0.07, type: 'spring' }}>{tr(p.name)}</motion.li>
                  ))}
                </ul>
                <div className="qres__btns">
                  <Link className="btn btn--wine" to={`/programs/bachelor?field=${best}`}>{t('quiz.see')}</Link>
                  <button type="button" className="btn btn--ghost" onClick={() => { setAnswers([]); go(0) }}>{t('quiz.again')}</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
