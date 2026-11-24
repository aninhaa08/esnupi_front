import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import { Outlet, useMatch } from 'react-router-dom'
import MascoteEsnupi from '../components/MascoteEsnupi'
import { AppDataContext } from '../context/AppDataContext'
import type { AppDataContextValue } from '../context/AppDataContext'
import { useFetch } from '../hooks/useFetch'
import { selectedPetStore } from '../lib/selectedPetStore'
import { UPCOMING_PATH } from '../lib/upcoming'
import type { Breed, Pet, Species, UpcomingEvent } from '../types'
import AlertsPanel from './AlertsPanel'
import Sidebar from './Sidebar'

const EMPTY: never[] = []

/**
 * Casca da área logada: menu lateral, conteúdo da rota e painel de alertas.
 * Busca uma vez os dados usados por várias partes da tela e os entrega pelo AppDataContext.
 */
const AppLayout = () => {
  const petsQuery = useFetch<Pet[]>('/pets')
  const speciesQuery = useFetch<Species[]>('/species')
  const breedsQuery = useFetch<Breed[]>('/breeds')
  const upcomingQuery = useFetch<UpcomingEvent[]>(UPCOMING_PATH)

  const petMatch = useMatch('/pets/:petId/*')
  const routePetId = petMatch && /^\d+$/.test(petMatch.params.petId ?? '') ? Number(petMatch.params.petId) : null
  const storedPetId = useSyncExternalStore(selectedPetStore.subscribe, selectedPetStore.getSnapshot)

  // Abrir a página de um pet também o torna o pet selecionado.
  useEffect(() => {
    if (routePetId !== null) selectedPetStore.set(routePetId)
  }, [routePetId])

  const pets = petsQuery.data ?? EMPTY
  const selectedPet =
    pets.find((pet) => pet.id === routePetId) ?? pets.find((pet) => pet.id === storedPetId) ?? pets[0] ?? null

  const selectPet = useCallback((id: number) => selectedPetStore.set(id), [])

  const catalogsLoading = speciesQuery.loading || breedsQuery.loading
  const catalogsError = speciesQuery.error ?? breedsQuery.error
  const { refetch: refetchSpecies } = speciesQuery
  const { refetch: refetchBreeds } = breedsQuery
  const refetchCatalogs = useCallback(() => {
    refetchSpecies()
    refetchBreeds()
  }, [refetchSpecies, refetchBreeds])

  const value = useMemo<AppDataContextValue>(
    () => ({
      pets,
      petsLoading: petsQuery.loading,
      petsError: petsQuery.error,
      refetchPets: petsQuery.refetch,
      species: speciesQuery.data ?? EMPTY,
      breeds: breedsQuery.data ?? EMPTY,
      catalogsLoading,
      catalogsError,
      refetchCatalogs,
      selectedPet,
      selectPet,
      upcoming: upcomingQuery.data ?? EMPTY,
      upcomingLoading: upcomingQuery.loading,
      upcomingError: upcomingQuery.error,
      refetchUpcoming: upcomingQuery.refetch,
    }),
    [
      pets,
      petsQuery.loading,
      petsQuery.error,
      petsQuery.refetch,
      speciesQuery.data,
      breedsQuery.data,
      catalogsLoading,
      catalogsError,
      refetchCatalogs,
      selectedPet,
      selectPet,
      upcomingQuery.data,
      upcomingQuery.loading,
      upcomingQuery.error,
      upcomingQuery.refetch,
    ],
  )

  return (
    <AppDataContext.Provider value={value}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Pular para o conteúdo
      </a>
      <div className="min-h-screen bg-light-purple/20 text-black lg:flex">
        <Sidebar />
        <main id="conteudo" className="min-w-0 flex-1 px-4 pb-12 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          <Outlet />
        </main>
        <aside className="hidden w-80 shrink-0 px-6 pt-8 xl:block">
          <div className="sticky top-8 space-y-6">
            <AlertsPanel />
            <MascoteEsnupi className="h-[clamp(12rem,calc(100vh-14rem),20rem)]" />
          </div>
        </aside>
      </div>
    </AppDataContext.Provider>
  )
}

export default AppLayout
