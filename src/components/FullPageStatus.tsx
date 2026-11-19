import type { ReactNode } from 'react'
import Loading from './Loading'

interface FullPageStatusProps {
  title?: string
  description?: string
  action?: ReactNode
}

/** Tela inteira de carregamento ou de erro (boot da sessão). Sem título, mostra só o spinner. */
const FullPageStatus = ({ title, description, action }: FullPageStatusProps) => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-light-purple/20 p-6 text-center">
    {title ? (
      <>
        <h1 className="text-xl font-semibold text-black">{title}</h1>
        {description && <p className="max-w-sm text-sm text-black/60">{description}</p>}
        {action}
      </>
    ) : (
      <Loading size="large" label="Carregando sua conta" />
    )}
  </div>
)

export default FullPageStatus
