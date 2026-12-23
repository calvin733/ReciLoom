import { useState, type SubmitEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { api, ApiError } from '../api.ts'
import { useAuth } from '../auth.ts'
import { Layout } from '../components/Layout.tsx'
import { TextField } from '../components/TextField.tsx'
import type { User } from '../types.ts'
import './AuthPage.css'

export function SignInPage() {
  const { user, setUser } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<ApiError | null>(null)
  const [sending, setSending] = useState(false)

  // Setelah login, kembali ke halaman sebelumnya atau ke Explore
  const from: string = location.state?.from ?? '/'
  if (user) return <Navigate to={from} state={location.state} replace />

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    setSending(true)
    setError(null)
    try {
      setUser(await api<User>('/auth/login', 'POST', { email, password }))
    } catch (caught) {
      setError(caught instanceof ApiError ? caught : new ApiError(0, "Can't reach the server."))
      setSending(false)
    }
  }

  const hasFieldErrors = Object.keys(error?.fields ?? {}).length > 0

  return (
    <Layout>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <h1 className="heading">Log in</h1>
        <div className="auth-fields">
          <TextField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={error?.fields.email}
          />
          <TextField
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={hasFieldErrors ? error?.fields.password : error?.message}
          />
        </div>
        <button className="button button-primary" disabled={sending}>
          Log in
        </button>
        <p className="auth-switch small muted">
          Don't have an account?{' '}
          <Link to="/register" className="label text-link">
            Sign up
          </Link>
        </p>
      </form>
    </Layout>
  )
}
