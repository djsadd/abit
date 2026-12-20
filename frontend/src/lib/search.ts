import type { Content, Program } from '../types'

export function matchesProgram(program: Program, fields: Content['fields'], query: string) {
  const term = query.trim().toLowerCase()
  if (term === 'it' || term === 'ит') return program.field === 'it'
  const values = [program.code, ...Object.values(program.name), ...Object.values(fields[program.field].name)]
  return !term || values.some(value => value?.toLowerCase().includes(term))
}
