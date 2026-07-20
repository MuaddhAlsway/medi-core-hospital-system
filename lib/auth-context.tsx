'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { API_BASE } from '@/lib/api-base'
import { useRouter } from 'next/navigation'

export type User = {
  id: string
  name: string
  email: string
  role: string
  specialty?: string
  department?: string
  phone?: string
}

type AuthContextType = {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (data: RegisterData) => Promise<void>
  logout: () => Promise<void>
  isClinical: boolean
  isAdmin: boolean
}

export type RegisterData = {
  name: string
  email: string
  password: string
  role: string
  specialty?: string
  department?: string
  license_number?: string
  phone?: string
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const stored = localStorage.getItem('medicore_token')
    if (!stored) {
      setLoading(false)
      return
    }
    setToken(stored)
    let retries = 3
    const tryFetch = (): Promise<void> =>
      fetch(API_BASE + '/api/auth/me', { headers: { Authorization: `Bearer ${stored}` } })
        .then((r) => r.json())
        .then((data) => {
          if (data.error) {
            localStorage.removeItem('medicore_token')
            setToken(null)
          } else {
            setUser(data)
          }
        })
        .catch(() => {
          if (--retries > 0) return new Promise((r) => setTimeout(r, 1000)).then(tryFetch)
        })
    tryFetch().finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch(API_BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? 'Login failed')
    localStorage.setItem('medicore_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    const res = await fetch(API_BASE + '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const result = await res.json()
    if (!res.ok) throw new Error(result.error ?? 'Registration failed')
    localStorage.setItem('medicore_token', result.token)
    setToken(result.token)
    setUser({ id: result.id, ...data } as any)
  }, [])

  const logout = useCallback(async () => {
    if (token) {
      await fetch(API_BASE + '/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
    }
    localStorage.removeItem('medicore_token')
    setToken(null)
    setUser(null)
    router.push('/login')
  }, [token, router])

  const isClinical = user?.role === 'doctor' || user?.role === 'nurse'
  const isAdmin = user?.role === 'super_admin' || user?.role === 'hospital_admin' || user?.role === 'chief_medical_officer'

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isClinical, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
