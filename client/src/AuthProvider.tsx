import { useEffect, useState, type ReactNode } from 'react'
import { api } from './api.ts'
import { AuthContext } from './auth.ts'
import type { User } from './types.ts'

export function AuthProvider({ children }: { children: ReactNode }) {
  // undefined = belum tahu, null = guest
  const [user, setUser] = useState<User | null | undefined>(undefined)

  useEffect(() => {
    api<User | null>('/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
  }, [])

  if (user === undefined) return null
  return <AuthContext value={{ user, setUser }}>{children}</AuthContext>
}
