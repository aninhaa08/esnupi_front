import type { UpcomingEvent, UpcomingKind } from '../types'
import type { IconName } from '../components/Icon'
import type { PetTabId } from '../pages/pet-detail/tabs'
import { daysUntil, formatShortDate } from './dates'

export type UrgencyStatus = 'overdue' | 'today' | 'soon' | 'later'

/** Dias à frente buscados no back (o back aceita de 1 a 365). */
export const UPCOMING_DAYS = 60

/**
 * Próximos compromissos de todos os pets. Com include_overdue=true o back também
 * devolve os vencidos dos últimos 30 dias.
 */
export const UPCOMING_PATH = `/appointments/upcoming?days=${UPCOMING_DAYS}&include_overdue=true`

/** Janela, em dias, para um compromisso virar alerta urgente. */
export const URGENT_WINDOW_DAYS = 7

export function getUrgency(event: UpcomingEvent, today?: Date): UrgencyStatus {
  const days = daysUntil(event.date, today)
  if (days < 0) return 'overdue'
  if (days === 0) return 'today'
  if (days <= URGENT_WINDOW_DAYS) return 'soon'
  return 'later'
}

export const isUrgent = (event: UpcomingEvent, today?: Date) => getUrgency(event, today) !== 'later'

/** "Atrasado há 3 dias", "Hoje", "Amanhã", "Em 5 dias" ou "Qui, 28/09". */
export function describeDueDate(event: UpcomingEvent, today?: Date): string {
  const days = daysUntil(event.date, today)
  if (days < 0) return days === -1 ? 'Atrasado há 1 dia' : `Atrasado há ${-days} dias`
  if (days === 0) return 'Hoje'
  if (days === 1) return 'Amanhã'
  if (days <= URGENT_WINDOW_DAYS) return `Em ${days} dias`
  return formatShortDate(event.date)
}

export const sortByDueDate = (events: UpcomingEvent[]) =>
  [...events].sort((a, b) => a.date.localeCompare(b.date))

interface KindMeta {
  label: string
  icon: IconName
  /** Aba do detalhe do pet onde o registro é feito. */
  tab: PetTabId
  /** Classes do Tailwind: barra lateral, fundo do ícone e cor do ícone. */
  bar: string
  chip: string
  card: string
}

export const kindMeta: Record<UpcomingKind, KindMeta> = {
  vaccine: {
    label: 'Vacina',
    icon: 'syringe',
    tab: 'vacinas',
    bar: 'bg-rose-500',
    chip: 'bg-rose-50 text-rose-700',
    card: 'border-rose-200 bg-rose-50/60',
  },
  medication: {
    label: 'Medicamento',
    icon: 'pill',
    tab: 'medicamentos',
    bar: 'bg-accent',
    chip: 'bg-accent-soft text-accent',
    card: 'border-indigo-200 bg-accent-soft/60',
  },
  grooming: {
    label: 'Banho e tosa',
    icon: 'scissors',
    tab: 'banho-e-tosa',
    bar: 'bg-secondary',
    chip: 'bg-emerald-50 text-primary',
    card: 'border-emerald-200 bg-emerald-50/60',
  },
}

/** Cor do texto da data conforme a urgência (todas com contraste AA sobre fundo claro). */
export const urgencyText: Record<UrgencyStatus, string> = {
  overdue: 'text-danger',
  today: 'text-amber-700',
  soon: 'text-primary',
  later: 'text-accent',
}
