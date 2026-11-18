import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import { renderWithAuth } from '../test/renderWithAuth'
import LoginPage from './LoginPage'

const renderLogin = (auth = {}) =>
  renderWithAuth(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
    auth,
  )

describe('LoginPage', () => {
  it('valida os campos antes de chamar o login', async () => {
    const user = userEvent.setup()
    const { auth } = renderLogin()

    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(screen.getByText('Informe seu e-mail.')).toBeInTheDocument()
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument()
    expect(auth.login).not.toHaveBeenCalled()
  })

  it('envia e-mail e senha', async () => {
    const user = userEvent.setup()
    const { auth } = renderLogin()

    await user.type(screen.getByLabelText('E-mail'), ' maria@email.com ')
    await user.type(screen.getByLabelText('Senha'), 'segredo123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => expect(auth.login).toHaveBeenCalledWith('maria@email.com', 'segredo123'))
  })

  it('mostra erro de credenciais quando a API responde 401', async () => {
    const user = userEvent.setup()
    renderLogin({ login: vi.fn().mockRejectedValue(new ApiError(401, 'Credenciais inválidas')) })

    await user.type(screen.getByLabelText('E-mail'), 'maria@email.com')
    await user.type(screen.getByLabelText('Senha'), 'errada')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos')
  })

  it('avisa quando a sessão expirou', () => {
    renderLogin({ sessionExpired: true })
    expect(screen.getByText(/Sua sessão expirou/)).toBeInTheDocument()
  })
})
