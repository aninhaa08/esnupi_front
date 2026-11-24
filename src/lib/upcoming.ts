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
    bar: 'bg-danger-dark',
    chip: 'bg-danger-light text-danger-dark',
    card: 'border-danger-main bg-danger-light',
  },
  medication: {
    label: 'Medicamento',
    icon: 'pill',
    tab: 'medicamentos',
    bar: 'bg-dark-purple',
    chip: 'bg-light-purple/40 text-dark-purple',
    card: 'border-light-purple bg-light-purple/30',
  },
  grooming: {
    label: 'Banho e tosa',
    icon: 'scissors',
    tab: 'banho-e-tosa',
    bar: 'bg-dark-green',
    chip: 'bg-light-green/40 text-dark-green',
    card: 'border-light-green bg-light-green/40',
  },
}

/**
 * Cor do texto da data conforme a urgência. Vermelho e amarelo da paleta não têm contraste
 * para texto pequeno, então atrasado e hoje usam texto preto com um ponto colorido (urgencyDot).
 */
export const urgencyText: Record<UrgencyStatus, string> = {
  overdue: 'text-black',
  today: 'text-black',
  soon: 'text-dark-green',
  later: 'text-dark-purple',
}

export const urgencyDot: Partial<Record<UrgencyStatus, string>> = {
  overdue: 'bg-danger-dark',
  today: 'bg-warning-dark',
}

/**
 * Atrasado fica vermelho e hoje fica amarelo, no lugar da cor do tipo de cuidado:
 * cartão do painel de alertas (card) e barra lateral da lista do dashboard (bar).
 */
export const urgencyCard: Partial<Record<UrgencyStatus, string>> = {
  overdue: 'border-danger-dark/50 bg-danger-light',
  today: 'border-warning-dark/50 bg-warning-main',
  soon: 'border-light-purple bg-white',    // próximos dias: neutro
  later: 'border-light-purple/60 bg-white',
}

export const urgencyBar: Partial<Record<UrgencyStatus, string>> = {
  overdue: 'bg-danger-dark',
  today: 'bg-warning-dark',
  soon: 'bg-light-blue',    // próximos dias: neutro
  later: 'bg-white',
}
