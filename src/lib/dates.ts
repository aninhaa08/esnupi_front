const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * Lê uma data ISO ("2026-11-20" ou "2026-11-20T14:00:00Z") como data local, sem hora.
 * `new Date("2026-11-20")` seria meia-noite UTC, ou seja, o dia anterior no Brasil.
 */
export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number)
  return new Date(year, month - 1, day)
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

/** Dias de hoje até a data: negativo se já passou, 0 se é hoje. */
export function daysUntil(iso: string, today: Date = new Date()): number {
  return Math.round((parseIsoDate(iso).getTime() - startOfDay(today).getTime()) / MS_PER_DAY)
}

/** "3 anos", "1 ano", "8 meses", "Menos de 1 mês". */
export function formatPetAge(birthDate: string | null, today: Date = new Date()): string | null {
  if (!birthDate) return null
  const birth = parseIsoDate(birthDate)
  let months = (today.getFullYear() - birth.getFullYear()) * 12 + (today.getMonth() - birth.getMonth())
  if (today.getDate() < birth.getDate()) months -= 1
  if (months < 0) return null
  if (months < 1) return 'Menos de 1 mês'
  if (months < 12) return months === 1 ? '1 mês' : `${months} meses`
  const years = Math.floor(months / 12)
  return years === 1 ? '1 ano' : `${years} anos`
}

const pad = (value: number) => String(value).padStart(2, '0')

/** Data local no formato do back e dos inputs de data: "2026-11-20". */
export const toIsoDate = (date: Date = new Date()): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** "20/11/2026". */
export const formatDate = (iso: string): string => parseIsoDate(iso).toLocaleDateString('pt-BR')

/** "Qui, 28/09". */
export function formatShortDate(iso: string): string {
  const date = parseIsoDate(iso)
  const weekday = date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')
  const dayMonth = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${dayMonth}`
}
