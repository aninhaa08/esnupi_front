import { Link } from 'react-router-dom'
import type { UpcomingEvent } from '../types'
import { describeDueDate, getUrgency, kindMeta, urgencyText } from '../lib/upcoming'
import { petTabPath } from '../pages/pet-detail/tabs'
import Icon from './Icon'

interface UpcomingEventItemProps {
  event: UpcomingEvent
  /** "row": linha da lista do dashboard. "card": cartão do painel de alertas. */
  variant?: 'row' | 'card'
  showPetName?: boolean
}

const UpcomingEventItem = ({ event, variant = 'row', showPetName = false }: UpcomingEventItemProps) => {
  const meta = kindMeta[event.type]
  const urgency = getUrgency(event)
  const to = petTabPath(event.pet_id, meta.tab)
  // Em banho e tosa o título já é o tipo de serviço; não repete "Banho e tosa".
  const kindLabel = event.title.toLowerCase() === meta.label.toLowerCase() ? null : meta.label
  const subtitle = [showPetName ? event.pet_name : null, kindLabel].filter(Boolean).join(' · ')

  if (variant === 'card') {
    const cardColors = urgency === 'overdue' ? 'border-rose-200 bg-rose-50/70' : meta.card
    return (
      <Link
        to={to}
        className={`flex items-start gap-3 rounded-2xl border p-3 transition hover:shadow-sm ${cardColors}`}
      >
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.chip}`}>
          <Icon name={meta.icon} className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-sm font-medium text-ink">{event.title}</span>
            <span className={`shrink-0 text-xs font-medium ${urgencyText[urgency]}`}>{describeDueDate(event)}</span>
          </span>
          <span className="mt-0.5 block text-xs text-muted">{subtitle}</span>
        </span>
      </Link>
    )
  }

  return (
    <Link to={to} className="flex items-center gap-4 px-4 py-3.5 transition hover:bg-canvas sm:px-5">
      <span aria-hidden="true" className={`h-10 w-1 shrink-0 rounded-full ${urgency === 'overdue' ? 'bg-danger' : meta.bar}`} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-ink">{event.title}</span>
        <span className="block truncate text-xs text-muted">{subtitle}</span>
      </span>
      <span className={`shrink-0 text-right text-xs font-medium ${urgencyText[urgency]}`}>
        {describeDueDate(event)}
      </span>
      <span className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-full sm:flex ${meta.chip}`}>
        <Icon name={meta.icon} className="h-4 w-4" />
      </span>
    </Link>
  )
}

export default UpcomingEventItem
