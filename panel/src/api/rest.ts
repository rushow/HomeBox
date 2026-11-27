const BASE = import.meta.env.VITE_AGENT_URL ?? 'http://127.0.0.1:8765'

export async function sendAction(type: string, params: Record<string, unknown> = {}) {
  const res = await fetch(`${BASE}/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, params }),
  })
  return res.json()
}

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, init)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json() as Promise<T>
}

export const agentBase = BASE
