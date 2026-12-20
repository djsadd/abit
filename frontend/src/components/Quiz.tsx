import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLang } from '../lib/hooks'
import { programUrl, useStore } from '../lib/store'
import { quizResult } from '../lib/score'
import { burst, originOf } from '../lib/confetti'
import Icon from './Icon'

const ORDER = ['business', 'law', 'it', 'creative', 'humanities', 'service']

export default function Quiz() {
  const { content } = useStore()
  const { t } = useTranslation()
  const { tr } = useLang()
  const quiz = content.quiz
  const [answers, setAnswers] = useState<number[]>([])
  const step = answers.length
  const heading = useRef<HTMLHeadingElement>(null)
  const best = step === quiz.length ? quizResult(answers, quiz, ORDER) : null

  useEffect(() => {
    if (best) burst(originOf(heading.current))
  }, [best])

  function go(next: number[]) {
    setAnswers(next)
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true })
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
    })
  }

  return (
    <section id="quiz">
      <div className="wrap quiz-stage">
        <div className="quiz-side">
          <h1 className="ticket">{t('guide.quiz')}</h1>
          <div className="progress-type" aria-hidden="true">
            {best ? '✳' : <><b key={step}>0{step+1}</b><span>/ 0{quiz.length}</span></>}
          </div>
          <p>{best ? t('quiz.result') : t('quiz.lead')}</p>
        </div>
        <div className="question-sheet">
          <div className="segments" aria-hidden="true">
            {quiz.map((_,i) => <i key={i} className={i <= step ? 'filled' : ''} />)}
          </div>
          <div key={step} className="question">
            <span>{best ? t('quiz.result') : t('quiz.q', { i: step + 1, n: quiz.length })}</span>
            <h2 ref={heading} tabIndex={-1}>{best ? tr(content.fields[best].name) : tr(quiz[step].q)}</h2>
            {best ? (
              <>
                <div className="matches">
                  {content.programs.bachelor.filter(p => p.field === best).map(p =>
                    <Link key={p.slug} to={programUrl('bachelor', p)}>{tr(p.name)}<Icon name="diagonal" /></Link>)}
                </div>
                <div className="qres__btns">
                  <Link className="btn btn--wine" to={'/programs/bachelor?field=' + best}>{t('quiz.see')}</Link>
                  <button className="btn btn--ghost" onClick={() => go([])}>{t('quiz.again')}</button>
                </div>
              </>
            ) : (
              <>
                <div className="answers">
                  {quiz[step].answers.map((a, i) => (
                    <button key={i} onClick={() => go([...answers, i])}>
                      <span>{'ABCDE'[i]}</span>{tr(a.text)}<Icon name="arrow" />
                    </button>
                  ))}
                </div>
                {step > 0 && <button className="back" onClick={() => go(answers.slice(0,-1))}>← {t('quiz.back')}</button>}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
