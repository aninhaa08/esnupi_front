import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Button from './Button'
import FullPageStatus from './FullPageStatus'

/** Libera as rotas filhas só para usuário logado; senão manda para o login guardando o destino. */
const ProtectedRoute = () => {
  const { status, retry, logout } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullPageStatus />

  if (status === 'error') {
    return (
      <FullPageStatus
        title="Não foi possível carregar sua conta"
        description="O servidor não respondeu. Verifique sua conexão e tente novamente."
        action={
          <div className="flex gap-3">
            <Button variant="ghost" onClick={logout}>
              Sair
            </Button>
            <Button onClick={retry}>Tentar novamente</Button>
          </div>
        }
      />
    )
  }

  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  }

  return <Outlet />
}

export default ProtectedRoute
