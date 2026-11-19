import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage, ApiError } from '../api/client'
import AuthCard from '../components/AuthCard'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../hooks/useAuth'

interface FieldErrors {
  email?: string
  password?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateLogin(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!email.trim()) errors.email = 'Informe seu e-mail.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Informe um e-mail válido, como nome@exemplo.com.'
  if (!password) errors.password = 'Informe sua senha.'
  return errors
}

/** Depois do login, o GuestRoute redireciona para a página que o usuário tentou abrir. */
const LoginPage = () => {
  const { login, sessionExpired } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validateLogin(email, password)
    setFieldErrors(errors)
    setFormError(null)
    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)
    try {
      await login(email.trim(), password)
    } catch (error) {
      setFormError(
        error instanceof ApiError && error.status === 401
          ? 'E-mail ou senha incorretos. Confira e tente novamente.'
          : getErrorMessage(error),
      )
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Entrar"
      description="Acompanhe a saúde e a rotina dos seus pets."
      footer={
        <>
          Ainda não tem conta?{' '}
          <Link to="/registro" className="font-medium text-dark-green underline-offset-2 hover:underline">
            Criar conta
          </Link>
        </>
      }
    >
      {sessionExpired && !formError && (
        <p role="status" className="mb-4 rounded-xl border border-warning-main bg-warning-light p-3 text-sm text-black">
          Sua sessão expirou. Entre novamente para continuar.
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldErrors.email}
        />
        <Input
          label="Senha"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldErrors.password}
        />
        {formError && (
          <p role="alert" className="rounded-xl border border-danger-main bg-danger-light p-3 text-sm text-black">
            {formError}
          </p>
        )}
        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Entrar
        </Button>
      </form>
    </AuthCard>
  )
}

export default LoginPage
