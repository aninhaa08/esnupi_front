import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '../api/auth'
import { ApiError, setUnauthorizedHandler, tokenStorage } from '../api/client'
import type { AuthResponse, RegisterInput, User } from '../types'
import { AuthContext } from './AuthContext'
import type { AuthContextValue, AuthStatus } from './AuthContext'

interface AuthProviderProps {
  children: ReactNode
}

/**
 * Guarda o token JWT e o usuário logado.
 * Com token salvo, carrega o usuário em GET /auth/me antes de liberar as rotas protegidas.
 */
const AuthProvider = ({ children }: AuthProviderProps) => {
  const [token, setToken] = useState<string | null>(() => tokenStorage.get())
  const [user, setUser] = useState<User | null>(null)
  const [bootFailed, setBootFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [sessionExpired, setSessionExpired] = useState(false)

  const clearSession = useCallback((expired: boolean) => {
    tokenStorage.clear()
    setToken(null)
    setUser(null)
    setBootFailed(false)
    setSessionExpired(expired)
  }, [])

  const logout = useCallback(() => clearSession(false), [clearSession])

  useEffect(() => {
    setUnauthorizedHandler(() => clearSession(true))
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  useEffect(() => {
    if (!token || user || bootFailed) return
    const controller = new AbortController()
    authApi
      .getMe(controller.signal)
      .then(setUser)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        // 401 já foi tratado pelo handler do cliente; outros erros mantêm o token.
        if (!(error instanceof ApiError && error.status === 401)) setBootFailed(true)
      })
    return () => controller.abort()
  }, [token, user, bootFailed, attempt])

  const startSession = useCallback((response: AuthResponse) => {
    tokenStorage.set(response.access_token)
    setToken(response.access_token)
    setUser(response.user)
    setSessionExpired(false)
  }, [])

  const login = useCallback(
    async (email: string, password: string) => startSession(await authApi.login(email, password)),
    [startSession],
  )

  const register = useCallback(
    async (input: RegisterInput) => startSession(await authApi.register(input)),
    [startSession],
  )

  const retry = useCallback(() => {
    setBootFailed(false)
    setAttempt((current) => current + 1)
  }, [])

  let status: AuthStatus = 'anonymous'
  if (token && user) status = 'authenticated'
  else if (token && bootFailed) status = 'error'
  else if (token) status = 'loading'

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, sessionExpired, login, register, logout, retry }),
    [user, status, sessionExpired, login, register, logout, retry],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
