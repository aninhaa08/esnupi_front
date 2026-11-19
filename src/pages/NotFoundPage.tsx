import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'

const NotFoundPage = () => (
  <div className="py-10">
    <EmptyState
      title="Página não encontrada"
      description="O endereço pode estar errado ou a página foi removida."
      action={
        <Link to="/" className="text-sm font-medium text-dark-green underline-offset-2 hover:underline">
          Voltar ao dashboard
        </Link>
      }
    />
  </div>
)

export default NotFoundPage
