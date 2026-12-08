import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '../data/auth-api'
import { AuthContext } from '../model/auth-context'
import type { User } from '../model/auth'

const TOKEN_KEY = 'printy.access-token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(Boolean(token))

  useEffect(() => {
    if (!token) return
    let active = true
    authApi.me(token).then((currentUser) => {
      if (active) setUser(currentUser)
    }).catch(() => {
      if (active) {
        localStorage.removeItem(TOKEN_KEY)
        setToken(null)
        setUser(null)
      }
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [token])

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password)
    localStorage.setItem(TOKEN_KEY, result.access_token)
    setUser(result.user)
    setToken(result.access_token)
  }, [])

  const register = useCallback(async (payload: { email: string; full_name: string; password: string; phone?: string }) => {
    await authApi.register(payload)
    await login(payload.email, payload.password)
  }, [login])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
    setToken(null)
  }, [])

  const value = useMemo(() => ({ user, token, loading, login, register, logout }), [user, token, loading, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
