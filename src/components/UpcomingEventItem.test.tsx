import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UpcomingEvent } from '../types'
import UpcomingEventItem from './UpcomingEventItem'

const event = (date: string): UpcomingEvent => ({
  type: 'medication',
  record_id: 1,
  pet_id: 1,
  pet_name: 'Thor',
  title: 'Vermífugo',
  date,
})

const renderCard = (date: string) => {
  render(
    <MemoryRouter>
      <UpcomingEventItem event={event(date)} variant="card" />
    </MemoryRouter>,
  )
  return screen.getByRole('link')
}

describe('UpcomingEventItem (cartão do painel de alertas)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 10, 17, 15, 30)) // 17/11/2026
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('fica amarelo quando o compromisso é hoje', () => {
    const card = renderCard('2026-11-17')
    expect(card).toHaveTextContent('Hoje')
    expect(card).toHaveClass('bg-warning-main')
  })

  it('fica vermelho quando está atrasado', () => {
    const card = renderCard('2026-11-15')
    expect(card).toHaveClass('bg-danger-light')
    expect(card).not.toHaveClass('bg-warning-main')
  })

  it('mantém a cor do tipo de cuidado nos próximos dias', () => {
    const card = renderCard('2026-11-20')
    expect(card).toHaveClass('bg-light-purple/30')
    expect(card).not.toHaveClass('bg-warning-main')
  })
})
