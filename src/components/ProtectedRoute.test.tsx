import { screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { renderWithAuth } from '../test/renderWithAuth'
import ProtectedRoute from './ProtectedRoute'

const LoginProbe = () => {
  const location = useLocation()
  return <p>login, voltar para {(location.state as { from: string }).from}</p>
}

const renderAt = (path: string, status: 'anonymous' | 'authenticated' | 'loading') =>
  renderWithAuth(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<LoginProbe />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/pets/:petId" element={<p>ficha do pet</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
    { status },
  )

describe('ProtectedRoute', () => {
  it('manda o visitante para o login guardando o destino', () => {
    renderAt('/pets/3?aba=peso', 'anonymous')
    expect(screen.getByText('login, voltar para /pets/3?aba=peso')).toBeInTheDocument()
  })

  it('libera a rota para usuário logado', () => {
    renderAt('/pets/3', 'authenticated')
    expect(screen.getByText('ficha do pet')).toBeInTheDocument()
  })

  it('mostra carregamento enquanto valida o token', () => {
    renderAt('/pets/3', 'loading')
    expect(screen.getByRole('status', { name: 'Carregando sua conta' })).toBeInTheDocument()
  })
})
