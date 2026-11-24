import { describe, expect, it } from 'vitest'
import type { UpcomingEvent } from '../types'
import { daysUntil, formatDate, formatPetAge, parseIsoDate, toIsoDate } from './dates'
import { describeDueDate, getUrgency } from './upcoming'

const today = new Date(2026, 10, 17, 15, 30) // 17/11/2026, à tarde

const event = (due_date: string): UpcomingEvent => ({
  type: 'vaccine',
  record_id: 1,
  pet_id: 1,
  pet_name: 'Thor',
  title: 'V10',
  date: due_date,
})

describe('datas', () => {
  it('lê data ISO como data local, sem voltar um dia', () => {
    const date = parseIsoDate('2026-11-20')
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 10, 20])
  })

  it('formata data ISO sem voltar um dia (usado no gráfico de peso)', () => {
    expect(formatDate('2026-10-01')).toBe('01/10/2026')
    expect(formatDate('2026-11-01')).toBe('01/11/2026')
  })

  it('conta dias até a data ignorando a hora atual', () => {
    expect(daysUntil('2026-11-17', today)).toBe(0)
    expect(daysUntil('2026-11-22', today)).toBe(5)
    expect(daysUntil('2026-11-14', today)).toBe(-3)
  })

  it('formata a idade do pet', () => {
    expect(formatPetAge('2023-05-10', today)).toBe('3 anos')
    expect(formatPetAge('2025-11-17', today)).toBe('1 ano')
    expect(formatPetAge('2026-03-20', today)).toBe('7 meses')
    expect(formatPetAge('2026-11-01', today)).toBe('Menos de 1 mês')
    expect(formatPetAge(null, today)).toBeNull()
  })
})

describe('próximos compromissos', () => {
  it('classifica a urgência', () => {
    expect(getUrgency(event('2026-11-14'), today)).toBe('overdue')
    expect(getUrgency(event('2026-11-17'), today)).toBe('today')
    expect(getUrgency(event('2026-11-24'), today)).toBe('soon')
    expect(getUrgency(event('2026-11-25'), today)).toBe('later')
  })

  it('descreve o prazo em português', () => {
    expect(describeDueDate(event('2026-11-14'), today)).toBe('Atrasado há 3 dias')
    expect(describeDueDate(event('2026-11-17'), today)).toBe('Hoje')
    expect(describeDueDate(event('2026-11-18'), today)).toBe('Amanhã')
    expect(describeDueDate(event('2026-11-22'), today)).toBe('Em 5 dias')
  })
})

describe('toIsoDate', () => {
  it('usa a data local, com zero à esquerda', () => {
    expect(toIsoDate(new Date(2026, 0, 5, 23, 50))).toBe('2026-01-05')
    expect(toIsoDate(today)).toBe('2026-11-17')
  })
})
