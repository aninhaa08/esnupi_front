import { api } from './client'
import type { AuthResponse, RegisterInput, User } from '../types'

export const login = (email: string, password: string) =>
  api<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })

export const register = (input: RegisterInput) =>
  api<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(input) })

export const getMe = (signal?: AbortSignal) => api<User>('/auth/me', { signal })
