import type { Content } from '../types'
import { useLang } from '../lib/hooks'
import { CountUp, Reveal } from './ui'

export default function Facts({ facts }: { facts: Content['facts'] }) {
  const { tr } = useLang()
  return (
    <section className="facts">
      <div className="wrap"><div className="facts__in">
        {facts.map((f, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <b><CountUp text={tr(f.value)} /></b>
            <span>{tr(f.label)}</span>
          </Reveal>
        ))}
      </div></div>
    </section>
  )
}
