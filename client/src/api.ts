export class ApiError extends Error {
  status: number
  fields: Record<string, string>

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

export async function api<T>(path: string, method: Method = 'GET', body?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  if (method !== 'GET') {
    const { token } = await api<{ token: string }>('/csrf')
    headers['X-CSRF-Token'] = token
  }

  let payload: BodyInit | undefined

  if (body instanceof Blob) {
    headers['Content-Type'] = body.type
    payload = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const response = await fetch(`/api${path}`, { method, headers, body: payload })
  if (response.status === 204) return undefined as T

  // Kalau server mati, jawabannya bisa bukan JSON
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data?.error ?? 'Something went wrong. Please try again.'
    throw new ApiError(response.status, message, data?.fields)
  }
  return data as T
}
