import { API_BASE_URL } from './client'

export const ga4PropertyIdPattern = /^[1-9]\d{0,19}$/

export interface GoogleProperty {
  propertyId: string
  timezone: string
  syncedAt: string | null
}

export interface GoogleAudience extends GoogleProperty {
  from: string
  to: string
  rows: { date: string; dau: number }[]
}

export interface GoogleReport {
  subject: string
  body: string
}

export async function googleRequest<T>(path: string, body?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/integrations/google/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('auth_token') ?? ''}`,
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
    cache: 'no-store',
    signal,
  })
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(String(error.message || response.statusText))
  }
  return response.json()
}
