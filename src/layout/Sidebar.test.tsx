import { screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AppDataContext } from '../context/AppDataContext'
import type { AppDataContextValue } from '../context/AppDataContext'
import { renderWithAuth } from '../test/renderWithAuth'
import type { Pet } from '../types'
import Sidebar from './Sidebar'

const pet: Pet = {
  id: 3,
  user_id: 1,
  breed_id: 10,
  breed_name: 'Golden Retriever',
  name: 'Thor',
  birth_date: null,
  gender: 'M',
  is_neutered: false,
}

const baseData: AppDataContextValue = {
  pets: [],
  petsLoading: false,
  petsError: null,
  refetchPets: vi.fn(),
  species: [],
  breeds: [],
  catalogsLoading: false,
  catalogsError: null,
  refetchCatalogs: vi.fn(),
  selectedPet: null,
  selectPet: vi.fn(),
  upcoming: [],
  upcomingLoading: false,
  upcomingError: null,
  refetchUpcoming: vi.fn(),
}

const renderSidebar = (data: Partial<AppDataContextValue>) =>
  renderWithAuth(
    <MemoryRouter>
      <AppDataContext.Provider value={{ ...baseData, ...data }}>
        <Sidebar />
      </AppDataContext.Provider>
    </MemoryRouter>,
    { status: 'authenticated', user: { id: 1, name: 'Maria', email: 'maria@email.com', phone: null, created_at: '' } },
  )

/** O menu aparece duas vezes no DOM (gaveta do celular só abre ao clicar); pega o do desktop. */
const desktopNav = () => screen.getAllByRole('navigation', { name: 'Principal' })[0]

describe('Sidebar', () => {
  it('bloqueia Saúde e Nutrição quando não há pets', () => {
    renderSidebar({ pets: [] })
    const nav = within(desktopNav())

    expect(nav.queryByRole('link', { name: /Saúde/ })).not.toBeInTheDocument()
    expect(nav.queryByRole('link', { name: /Nutrição/ })).not.toBeInTheDocument()
    expect(nav.getByText('Saúde').closest('[aria-disabled="true"]')).not.toBeNull()
    expect(nav.getByText('Nutrição').closest('[aria-disabled="true"]')).not.toBeNull()
    expect(nav.getByRole('link', { name: /Adicionar pet/ })).toHaveAttribute('href', '/pets/novo')
  })

  it('libera Saúde e Nutrição para o pet selecionado', () => {
    renderSidebar({ pets: [pet], selectedPet: pet })
    const nav = within(desktopNav())

    expect(nav.getByRole('link', { name: 'Saúde' })).toHaveAttribute('href', '/pets/3?aba=vacinas')
    expect(nav.getByRole('link', { name: 'Nutrição' })).toHaveAttribute('href', '/pets/3?aba=dieta')
    expect(nav.queryByText('Bloqueado')).not.toBeInTheDocument()
  })

  it('não bloqueia enquanto os pets carregam', () => {
    renderSidebar({ pets: [], petsLoading: true })
    expect(within(desktopNav()).queryByText('Bloqueado')).not.toBeInTheDocument()
  })
})
