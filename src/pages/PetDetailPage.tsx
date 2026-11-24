import { useId, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import ErrorNotice from '../components/ErrorNotice'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import PageHeader from '../components/PageHeader'
import { useAppData } from '../hooks/useAppData'
import { formatDate, formatPetAge } from '../lib/dates'
import { describeBreed, genderLabel } from '../lib/pets'
import PetTabPanel from './pet-detail/PetTabPanel'
import { findTab, petTabs } from './pet-detail/tabs'

/** Ficha do pet: cabeçalho, resumo e as abas de registros (conteúdo das abas: F2). */
const PetDetailPage = () => {
  const { petId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { pets, petsLoading, petsError, refetchPets, breeds, species } = useAppData()
  const tabsId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const pet = pets.find((item) => String(item.id) === petId)
  const activeTab = findTab(searchParams.get('aba'))

  if (!pet) {
    if (petsLoading) {
      return (
        <div className="flex justify-center py-16">
          <Loading size="large" label="Carregando pet" />
        </div>
      )
    }
    if (petsError) return <ErrorNotice message="Não foi possível carregar o pet." onRetry={refetchPets} />
    return (
      <div className="space-y-4">
        <ErrorNotice message="Não encontramos este pet. Ele pode ter sido excluído." />
        <Link to="/pets" className="inline-block text-sm font-medium text-dark-green underline-offset-2 hover:underline">
          Ver meus pets
        </Link>
      </div>
    )
  }

  const { breedName, speciesName } = describeBreed(pet, breeds, species)
  const age = formatPetAge(pet.birth_date)
  const isNutrition = activeTab.group === 'nutricao'

  const facts = [
    { label: 'Espécie', value: speciesName ?? '—' },
    { label: 'Nascimento', value: pet.birth_date ? formatDate(pet.birth_date) : 'Não informado' },
    { label: 'Sexo', value: genderLabel[pet.gender] },
    { label: 'Castrado', value: pet.is_neutered ? 'Sim' : 'Não' },
  ]

  const selectTab = (index: number) => {
    const tab = petTabs[index]
    setSearchParams({ aba: tab.id }, { replace: true })
    tabRefs.current[index]?.focus()
  }

  // Setas, Home e End movem entre as abas (padrão WAI-ARIA de tabs).
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = petTabs.length - 1
    const next: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }
    if (event.key in next) {
      event.preventDefault()
      selectTab(next[event.key])
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={isNutrition ? 'Plano nutricional' : 'Central de saúde'}
        title={isNutrition ? `Nutrição de ${pet.name}` : `Saúde de ${pet.name}`}
        description={
          isNutrition
            ? 'Acompanhe a dieta e a evolução do peso.'
            : 'Acompanhe vacinas, medicamentos, consultas e banho e tosa.'
        }
        action={
          <Link
            to={`/pets/${pet.id}/editar`}
            className="inline-flex items-center gap-2 rounded-xl bg-dark-purple px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-dark-blue"
          >
            <Icon name="pencil" className="h-4 w-4" />
            Editar pet
          </Link>
        }
      />

      <section
        aria-label={`Dados de ${pet.name}`}
        className="mb-6 flex flex-col gap-5 rounded-3xl border border-light-purple/40 bg-white p-5 shadow-sm md:flex-row md:items-center"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-warning-main text-warning-dark">
            <Icon name="paw" className="h-7 w-7" />
          </span>
          <div>
            <p className="text-lg font-medium text-black">{pet.name}</p>
            <p className="text-sm text-black/60">{[breedName ?? 'Raça não informada', age].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
        <dl className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 md:border-l md:border-light-purple/40 md:pl-5">
          {facts.map((fact) => (
            <div key={fact.label} className="rounded-xl bg-light-purple/20 px-3 py-2">
              <dt className="text-xs text-black/60">{fact.label}</dt>
              <dd className="truncate text-sm font-medium text-black">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div
        role="tablist"
        aria-label={`Registros de ${pet.name}`}
        className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-light-purple/40 bg-white p-1.5 shadow-sm"
      >
        {petTabs.map((tab, index) => {
          const isActive = tab.id === activeTab.id
          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element
              }}
              type="button"
              role="tab"
              id={`${tabsId}-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`${tabsId}-panel`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectTab(index)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm transition ${
                isActive ? 'bg-dark-green font-medium text-white shadow-sm' : 'text-black hover:bg-light-purple/20'
              }`}
            >
              <Icon name={tab.icon} className="h-4 w-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`${tabsId}-panel`}
        aria-labelledby={`${tabsId}-tab-${activeTab.id}`}
        className="rounded-3xl border border-light-purple/40 bg-white p-5 shadow-sm sm:p-6"
      >
        <PetTabPanel key={`${pet.id}-${activeTab.id}`} petId={pet.id} tab={activeTab.id} />
      </div>
    </>
  )
}

export default PetDetailPage
