import type { ReactNode } from 'react'
import Logo from './Logo'

interface AuthCardProps {
  title: string
  description: string
  children: ReactNode
  footer: ReactNode
}

/** Moldura das telas de login e registro. */
const AuthCard = ({ title, description, children, footer }: AuthCardProps) => (
  <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
    <div className="w-full max-w-md">
      <Logo className="mb-8 justify-center" />
      <main className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        <p className="mt-1 text-sm text-muted">{description}</p>
        <div className="mt-6">{children}</div>
      </main>
      <p className="mt-6 text-center text-sm text-muted">{footer}</p>
    </div>
  </div>
)

export default AuthCard
