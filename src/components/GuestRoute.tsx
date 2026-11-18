import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import FullPageStatus from './FullPageStatus'

/** Rotas só para visitantes (login e registro). Quem já está logado volta para onde ia. */
const GuestRoute = () => {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullPageStatus />
  if (status === 'authenticated') {
    const state: unknown = location.state
    const from =
      state && typeof state === 'object' && 'from' in state && typeof state.from === 'string' ? state.from : '/'
    return <Navigate to={from} replace />
  }
  return <Outlet />
}

export default GuestRoute
