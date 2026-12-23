import { useState, type SubmitEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { api, ApiError } from '../api.ts'
import { useAuth } from '../auth.ts'
import { Layout } from '../components/Layout.tsx'
import { TextField } from '../components/TextField.tsx'
import type { User } from '../types.ts'
import './AuthPage.css'

export function SignUpPage() {
  const { user, setUser } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<ApiError | null>(null)
  const [sending, setSending] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    setSending(true)
    setError(null)
    try {
      setUser(await api<User>('/auth/register', 'POST', { name, email, password }))
    } catch (caught) {
      setError(caught instanceof ApiError ? caught : new ApiError(0, "Can't reach the server."))
      setSending(false)
    }
  }

  const hasFieldErrors = Object.keys(error?.fields ?? {}).length > 0

  return (
    <Layout>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <h1 className="heading">Sign up</h1>
        <div className="auth-fields">
          <TextField
            id="name"
            label="Name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={error?.fields.name}
          />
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
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={hasFieldErrors ? error?.fields.password : error?.message}
          />
        </div>
        <button className="button button-primary" disabled={sending}>
          Sign up
        </button>
        <p className="auth-switch small muted">
          Already have an account?{' '}
          <Link to="/login" className="label text-link">
            Log in
          </Link>
        </p>
      </form>
    </Layout>
  )
}
