import type { Program, Rules } from '../types'

export type ProgramStatus = { kind: 'grant' } | { kind: 'paid' } | { kind: 'short'; by: number }

export function programStatus(p: Program, score: number): ProgramStatus {
  if (p.grant != null && score >= p.grant) return { kind: 'grant' }
  if (p.paid != null && score >= p.paid) return { kind: 'paid' }
  return { kind: 'short', by: (p.paid ?? 0) - score }
}

export type Rector =
  | { kind: 'full' }
  | { kind: 'yes' }
  | { kind: 'no'; by: number }
  | { kind: 'low' }

export function evaluate(score: number, altyn: boolean, programs: Program[], rules: Rules) {
  const paid = programs.filter(p => p.paid != null && score >= p.paid).length
  const grant = programs.filter(p => p.grant != null && score >= p.grant).length
  let rector: Rector
  if (altyn && score >= rules.altyn_min) rector = { kind: 'full' }
  else if (score >= rules.rector_min) rector = { kind: 'yes' }
  else if (score >= rules.paid_min) rector = { kind: 'no', by: rules.rector_min - score }
  else rector = { kind: 'low' }
  return { paid, grant, rector }
}

/** Направление с наибольшим числом очков; при равенстве — первое по порядку. */
export function quizResult(answers: number[], quiz: { answers: { fields: string[] }[] }[], order: string[]): string {
  const score: Record<string, number> = {}
  answers.forEach((a, i) => quiz[i]?.answers[a]?.fields.forEach(f => { score[f] = (score[f] ?? 0) + 1 }))
  return order.reduce((best, f) => ((score[f] ?? 0) > (score[best] ?? 0) ? f : best), order[0])
}

export const fmtMoney = (n: number) => n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ')
