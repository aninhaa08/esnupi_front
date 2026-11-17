import { createContext } from 'react'
import type { Breed, Pet, Species, UpcomingEvent } from '../types'

/**
 * Dados buscados uma vez no layout e compartilhados pelas telas logadas
 * (menu lateral, painel de alertas, dashboard e páginas de pet).
 */
export interface AppDataContextValue {
  pets: Pet[]
  petsLoading: boolean
  petsError: Error | null
  refetchPets: () => void

  species: Species[]
  breeds: Breed[]
  catalogsLoading: boolean
  catalogsError: Error | null
  refetchCatalogs: () => void

  /** Pet do menu lateral: o da URL atual, senão o último escolhido, senão o primeiro. */
  selectedPet: Pet | null
  selectPet: (id: number) => void

  upcoming: UpcomingEvent[]
  upcomingLoading: boolean
  upcomingError: Error | null
  refetchUpcoming: () => void
}

export const AppDataContext = createContext<AppDataContextValue | null>(null)
