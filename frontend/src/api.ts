import type { Content, Lead, LeadIn, LeadStatus } from './types'

const BASE = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })
  if (!res.ok) throw new ApiError(res.status, await res.text())
  return res.json() as Promise<T>
}

export const api = {
  content: () => req<Content>('/api/content'),
  holiday: () => req<Pick<Content, 'new_year'>>('/api/holiday', { cache: 'no-store' }),
  setHoliday: (token: string, enabled: boolean) =>
    req<Pick<Content, 'new_year'>>('/api/holiday', {
      method: 'PATCH', body: JSON.stringify({ new_year: enabled }), headers: { 'X-Admin-Token': token },
    }),
  createLead: (lead: LeadIn) => req<{ ok: true; id?: number }>('/api/leads', { method: 'POST', body: JSON.stringify(lead) }),
  leads: (token: string, status?: LeadStatus) =>
    req<Lead[]>('/api/leads' + (status ? `?status=${status}` : ''), { headers: { 'X-Admin-Token': token } }),
  setStatus: (token: string, id: number, status: LeadStatus) =>
    req<Lead>(`/api/leads/${id}`, { method: 'PATCH', body: JSON.stringify({ status }), headers: { 'X-Admin-Token': token } }),
}
