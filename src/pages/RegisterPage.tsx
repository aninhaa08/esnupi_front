import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import AuthCard from '../components/AuthCard'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../hooks/useAuth'

interface RegisterValues {
  name: string
  email: string
  password: string
  confirmPassword: string
}

type FieldErrors = Partial<Record<keyof RegisterValues, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD = 8

function validate(values: RegisterValues): FieldErrors {
  const errors: FieldErrors = {}
  if (!values.name.trim()) errors.name = 'Informe seu nome.'
  if (!values.email.trim()) errors.email = 'Informe seu e-mail.'
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Informe um e-mail válido, como nome@exemplo.com.'
  if (values.password.length < MIN_PASSWORD) errors.password = `Use pelo menos ${MIN_PASSWORD} caracteres.`
  if (values.confirmPassword !== values.password) errors.confirmPassword = 'As senhas não conferem.'
  return errors
}

const RegisterPage = () => {
  const { register } = useAuth()
  const [values, setValues] = useState<RegisterValues>({ name: '', email: '', password: '', confirmPassword: '' })
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const update = (field: keyof RegisterValues) => (event: ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [field]: event.target.value }))

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validate(values)
    setFieldErrors(errors)
    setFormError(null)
    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)
    try {
      await register({ name: values.name.trim(), email: values.email.trim(), password: values.password })
    } catch (error) {
      setFormError(getErrorMessage(error))
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Criar conta"
      description="Cadastre-se para organizar vacinas, consultas e a rotina dos seus pets."
      footer={
        <>
          Já tem conta?{' '}
          <Link to="/login" className="font-medium text-dark-green underline-offset-2 hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input label="Nome" autoComplete="name" value={values.name} onChange={update('name')} error={fieldErrors.name} />
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={update('email')}
          error={fieldErrors.email}
        />
        <Input
          label="Senha"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={update('password')}
          error={fieldErrors.password}
        />
        <Input
          label="Confirmar senha"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={update('confirmPassword')}
          error={fieldErrors.confirmPassword}
        />
        {formError && (
          <p role="alert" className="rounded-xl border border-danger-main bg-danger-light p-3 text-sm text-black">
            {formError}
          </p>
        )}
        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Criar conta
        </Button>
      </form>
    </AuthCard>
  )
}

export default RegisterPage
