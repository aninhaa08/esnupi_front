import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import UpcomingEventItem from '../components/UpcomingEventItem'
import { useAppData } from '../hooks/useAppData'
import { isUrgent, sortByDueDate } from '../lib/upcoming'
import { petTabPath } from '../pages/pet-detail/tabs'

/** Coluna direita: compromissos vencidos ou dos próximos 7 dias, de todos os pets. */
const AlertsPanel = () => {
  const { upcoming, upcomingLoading, upcomingError, refetchUpcoming, selectedPet, pets } = useAppData()
  const alerts = sortByDueDate(upcoming.filter((event) => isUrgent(event)))
  const showPetName = pets.length > 1

  return (
    <section aria-labelledby="alertas-titulo" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 id="alertas-titulo" className="text-sm font-medium text-black">
          Alertas urgentes
        </h2>
        {alerts.length > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-dark px-1.5 text-xs font-semibold text-black">
            {alerts.length}
            <span className="sr-only"> alertas</span>
          </span>
        )}
      </div>

      {upcomingLoading && upcoming.length === 0 ? (
        <div className="flex justify-center py-6">
          <Loading label="Carregando alertas" />
        </div>
      ) : upcomingError ? (
        <div role="alert" className="rounded-2xl border border-danger-main bg-danger-light p-3 text-sm text-black">
          Não foi possível carregar os alertas.{' '}
          <button type="button" onClick={refetchUpcoming} className="font-medium underline">
            Tentar novamente
          </button>
        </div>
      ) : alerts.length === 0 ? (
        <p className="rounded-2xl border border-light-purple/40 bg-white p-4 text-sm text-black/60">
          Nenhum cuidado vencido ou para os próximos 7 dias.
        </p>
      ) : (
        <ul className="space-y-2">
          {alerts.map((event) => (
            <li key={`${event.type}-${event.record_id}`}>
              <UpcomingEventItem event={event} variant="card" showPetName={showPetName} />
            </li>
          ))}
        </ul>
      )}

      {selectedPet && (
        <Link
          to={petTabPath(selectedPet.id)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-dark-green px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-dark-green/90"
        >
          <Icon name="plus" className="h-4 w-4" />
          Registrar cuidado
        </Link>
      )}
    </section>
  )
}

export default AlertsPanel
