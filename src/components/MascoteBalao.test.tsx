import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppDataContext } from '../context/AppDataContext'
import type { AppDataContextValue } from '../context/AppDataContext'
import type { Pet, UpcomingEvent } from '../types'
import MascoteBalao from './MascoteBalao'

const pet: Pet = {
  id: 7,
  user_id: 1,
  breed_id: 10,
  breed_name: 'Beagle',
  name: 'Thor',
  birth_date: null,
  gender: 'M',
  is_neutered: false,
}

const evento = (date: string, title: string): UpcomingEvent => ({
  type: 'medication',
  record_id: 1,
  pet_id: 7,
  pet_name: 'Thor',
  title,
  date,
})

const renderBalao = (dados: Partial<AppDataContextValue> = {}) => {
  const value: AppDataContextValue = {
    pets: [pet],
    petsLoading: false,
    petsError: null,
    refetchPets: vi.fn(),
    species: [],
    breeds: [],
    catalogsLoading: false,
    catalogsError: null,
    refetchCatalogs: vi.fn(),
    selectedPet: pet,
    selectPet: vi.fn(),
    upcoming: [],
    upcomingLoading: false,
    upcomingError: null,
    refetchUpcoming: vi.fn(),
    ...dados,
  }
  render(
    <MemoryRouter>
      <AppDataContext.Provider value={value}>
        <MascoteBalao />
      </AppDataContext.Provider>
    </MemoryRouter>,
  )
}

describe('MascoteBalao', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 10, 17, 15, 30)) // 17/11/2026
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('mostra primeiro o cuidado mais próximo, com link para a aba do registro', () => {
    renderBalao({
      upcoming: [evento('2026-11-20', 'Vermífugo'), evento('2026-11-17', 'Afoxolaner'), evento('2027-01-10', 'V10')],
    })

    const link = screen.getByRole('link')
    expect(link).toHaveTextContent('Próximo cuidado')
    expect(link).toHaveTextContent('Afoxolaner')
    expect(link).toHaveTextContent('Thor · Hoje')
    expect(link).toHaveAttribute('href', '/pets/7?aba=medicamentos')
  })

  it('sem cuidados próximos, mostra dicas e avança com o botão', async () => {
    const user = userEvent.setup()
    renderBalao({ upcoming: [evento('2027-01-10', 'V10')] })

    expect(screen.getByText(/Pese seu pet uma vez por mês/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Próxima mensagem do Esnupi' }))
    expect(screen.getByText(/informe a próxima dose/)).toBeInTheDocument()
  })

  it('sem pets, convida a cadastrar o primeiro', () => {
    renderBalao({ pets: [], selectedPet: null })

    expect(screen.getByText(/Cadastre seu primeiro pet/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Adicionar pet' })).toHaveAttribute('href', '/pets/novo')
  })
})
