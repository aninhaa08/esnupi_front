import { createContext } from 'react'
import type { RegisterInput, User } from '../types'

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'error'

export interface AuthContextValue {
  user: User | null
  status: AuthStatus
  /** true quando o usuário foi deslogado por um 401 (token vencido ou inválido). */
  sessionExpired: boolean
  login: (email: string, password: string) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => void
  /** Tenta de novo carregar o usuário quando o servidor estava fora do ar. */
  retry: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
