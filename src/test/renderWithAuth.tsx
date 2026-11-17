import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { vi } from 'vitest'
import { AuthContext } from '../auth/AuthContext'
import type { AuthContextValue } from '../auth/AuthContext'

/** Renderiza com um AuthContext falso, para testar telas sem o AuthProvider real. */
export function renderWithAuth(ui: ReactElement, auth: Partial<AuthContextValue> = {}) {
  const value: AuthContextValue = {
    user: null,
    status: 'anonymous',
    sessionExpired: false,
    login: vi.fn().mockResolvedValue(undefined),
    register: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn(),
    retry: vi.fn(),
    ...auth,
  }
  return { ...render(<AuthContext.Provider value={value}>{ui}</AuthContext.Provider>), auth: value }
}
