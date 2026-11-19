import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import ErrorNotice from '../components/ErrorNotice'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import PageHeader from '../components/PageHeader'
import UpcomingEventItem from '../components/UpcomingEventItem'
import { useAppData } from '../hooks/useAppData'
import { useAuth } from '../hooks/useAuth'
import { getUrgency, isUrgent, sortByDueDate } from '../lib/upcoming'

const SummaryCard = ({ value, label, tone }: { value: number; label: string; tone: 'danger' | 'today' | 'accent' }) => {
  const tones = {
    danger: 'border-danger-main bg-danger-light text-danger-dark',
    today: 'border-warning-main bg-warning-light text-black',
    accent: 'border-light-purple bg-light-purple/30 text-dark-purple',
  }
  return (
    <div className={`rounded-2xl border px-4 py-4 text-center ${tones[tone]}`}>
      <p className="text-2xl font-medium">{value}</p>
      <p className="text-xs text-black/60">{label}</p>
    </div>
  )
}

/** Dashboard de próximos compromissos do pet selecionado (F1.5). */
const DashboardPage = () => {
  const { user } = useAuth()
  const { pets, petsLoading, selectedPet, upcoming, upcomingLoading, upcomingError, refetchUpcoming } = useAppData()
  const firstName = user?.name.trim().split(/\s+/)[0] ?? ''

  if (petsLoading && pets.length === 0) {
    return (
      <div className="flex justify-center py-16">
        <Loading size="large" label="Carregando dashboard" />
      </div>
    )
  }

  if (!selectedPet) {
    return (
      <>
        <PageHeader title={`Olá, ${firstName}!`} description="Comece cadastrando o seu pet." />
        <EmptyState
          title="Nenhum pet cadastrado"
          description="Com o pet cadastrado, você vê aqui as próximas vacinas, medicamentos e banhos."
          action={
            <Link
              to="/pets/novo"
              className="inline-flex items-center gap-2 rounded-xl bg-dark-green px-4 py-2.5 text-sm font-medium text-white hover:bg-dark-green/90"
            >
              <Icon name="plus" className="h-4 w-4" />
              Adicionar pet
            </Link>
          }
        />
      </>
    )
  }

  const events = sortByDueDate(upcoming.filter((event) => event.pet_id === selectedPet.id))
  const counts = { overdue: 0, today: 0, soon: 0, later: 0 }
  for (const event of events) counts[getUrgency(event)] += 1
  const urgentCount = events.filter((event) => isUrgent(event)).length

  const subtitle =
    urgentCount === 0
      ? `Nenhum cuidado urgente para ${selectedPet.name}`
      : `${urgentCount} ${urgentCount === 1 ? 'cuidado urgente' : 'cuidados urgentes'} para ${selectedPet.name}`

  const renderEvents = () => {
    if (upcomingLoading && upcoming.length === 0) {
      return (
        <div className="flex justify-center py-10">
          <Loading label="Carregando compromissos" />
        </div>
      )
    }
    if (upcomingError) {
      return <ErrorNotice message="Não foi possível carregar os próximos compromissos." onRetry={refetchUpcoming} />
    }
    if (events.length === 0) {
      return (
        <EmptyState
          title="Nenhum compromisso agendado"
          description={`Registre vacinas, medicamentos ou banhos com data de retorno para ver os lembretes de ${selectedPet.name} aqui.`}
        />
      )
    }
    return (
      <ul className="divide-y divide-light-purple/40 overflow-hidden rounded-3xl border border-light-purple/40 bg-white shadow-sm">
        {events.map((event) => (
          <li key={`${event.type}-${event.record_id}`}>
            <UpcomingEventItem event={event} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <PageHeader title={`Olá, ${firstName}!`} description={subtitle} />

      {/* Espaço reservado para o mascote, que será criado depois em computação gráfica. */}

      <section aria-label="Resumo" className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard value={counts.overdue} label="Atrasados" tone="danger" />
        <SummaryCard value={counts.today} label="Para hoje" tone="today" />
        <SummaryCard value={counts.soon} label="Próximos 7 dias" tone="accent" />
      </section>

      <section aria-labelledby="proximos-eventos">
        <h2 id="proximos-eventos" className="mb-3 text-base font-medium text-black">
          Próximos eventos
        </h2>
        {renderEvents()}
      </section>
    </>
  )
}

export default DashboardPage
