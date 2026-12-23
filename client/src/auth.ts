import { createContext, useContext } from 'react'
import type { User } from './types.ts'

type AuthContextValue = {
  user: User | null
  setUser: (user: User | null) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return value
}
