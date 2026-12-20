import { useTranslation } from 'react-i18next'
import PageHero from '../components/PageHero'
import Quiz from '../components/Quiz'

export default function QuizPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHero photo="students" title={t('quiz.title')} slogan={t('quiz.lead')} crumbs={[['/quiz', t('nav.quiz')]]} />
      <Quiz />
    </>
  )
}
