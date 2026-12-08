import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { apiRequest } from '../services/apiClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading')
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')

  const requestIdRef = useRef(0)
  const inFlightRef = useRef(null)

  const checkSession = useCallback(() => {
    if (inFlightRef.current) {
      return inFlightRef.current
    }

    const requestId = ++requestIdRef.current
    setStatus('loading')
    setError('')

    const promise = (async () => {
      try {
        const data = await apiRequest('/dashboard')
        if (requestId !== requestIdRef.current) return
        setStatus('authenticated')
        setUser(data?.member ?? null)
        setError('')
        return 'authenticated'
      } catch (err) {
        if (requestId !== requestIdRef.current) return
        const message = err?.message || ''
        if (message.toLowerCase().includes('connect')) {
          setStatus('unauthenticated')
          setUser(null)
          setError('')
          return 'unauthenticated'
        }
        setStatus('error')
        setError(message || 'Impossible de vérifier la session.')
        return 'error'
      } finally {
        inFlightRef.current = null
      }
    })()

    inFlightRef.current = promise
    return promise
  }, [])

  const logout = useCallback(async () => {
    requestIdRef.current += 1
    inFlightRef.current = null
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
    } catch {
      // Ignore backend errors; local state is cleared regardless.
    }
    sessionStorage.removeItem('csrfToken')
    setStatus('unauthenticated')
    setUser(null)
    setError('')
  }, [])

  useEffect(() => {
    checkSession()
  }, [checkSession])

  const value = { status, user, error, checkSession, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
