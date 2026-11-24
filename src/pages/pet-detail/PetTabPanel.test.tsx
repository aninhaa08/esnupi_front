import { render, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppDataContext } from '../../context/AppDataContext'
import type { AppDataContextValue } from '../../context/AppDataContext'
import type { Pet } from '../../types'
import PetTabPanel from './PetTabPanel'
import type { PetTabId } from './tabs'

const pet: Pet = {
  id: 7,
  user_id: 1,
  breed_id: 10,
  breed_name: 'Siamês',
  name: 'Luna',
  birth_date: null,
  gender: 'F',
  is_neutered: false,
}

const appData: AppDataContextValue = {
  pets: [pet],
  petsLoading: false,
  petsError: null,
  refetchPets: vi.fn(),
  species: [{ id: 2, name: 'Gato' }],
  breeds: [{ id: 10, species_id: 2, name: 'Siamês' }],
  catalogsLoading: false,
  catalogsError: null,
  refetchCatalogs: vi.fn(),
  selectedPet: pet,
  selectPet: vi.fn(),
  upcoming: [],
  upcomingLoading: false,
  upcomingError: null,
  refetchUpcoming: vi.fn(),
}

const requestedPaths = async (tab: PetTabId, expectedCount: number) => {
  const fetchMock = vi.fn().mockResolvedValue(new Response('[]', { status: 200 }))
  vi.stubGlobal('fetch', fetchMock)
  render(
    <AppDataContext.Provider value={appData}>
      <PetTabPanel petId={pet.id} tab={tab} />
    </AppDataContext.Provider>,
  )
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(expectedCount))
  return fetchMock.mock.calls.map(([url]) => url as string).sort()
}

/** Caminhos do esnupi_back (app/routes). Se mudar lá, este teste avisa aqui. */
describe('PetTabPanel: contrato com o back', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('vacinas: registros, vacinas da espécie do pet e prestadores', async () => {
    expect(await requestedPaths('vacinas', 3)).toEqual([
      '/api/pets/7/vaccines',
      '/api/service-providers',
      '/api/vaccines?species_id=2',
    ])
  })

  it('medicamentos', async () => {
    expect(await requestedPaths('medicamentos', 2)).toEqual(['/api/medications', '/api/pets/7/medications'])
  })

  it('consultas', async () => {
    expect(await requestedPaths('consultas', 2)).toEqual(['/api/pets/7/vet-visits', '/api/service-providers'])
  })

  it('banho e tosa', async () => {
    expect(await requestedPaths('banho-e-tosa', 2)).toEqual(['/api/pets/7/grooming', '/api/service-providers'])
  })

  it('dieta', async () => {
    expect(await requestedPaths('dieta', 1)).toEqual(['/api/pets/7/diets'])
  })

  it('peso', async () => {
    expect(await requestedPaths('peso', 1)).toEqual(['/api/pets/7/weights'])
  })
})
