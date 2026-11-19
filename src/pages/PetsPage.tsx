import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import ErrorNotice from '../components/ErrorNotice'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import PageHeader from '../components/PageHeader'
import { useAppData } from '../hooks/useAppData'
import { formatPetAge } from '../lib/dates'
import { describeBreed, genderLabel } from '../lib/pets'
import { petTabPath } from './pet-detail/tabs'

const addPetClasses =
  'inline-flex items-center gap-2 rounded-xl bg-dark-green px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-dark-green/90'

const PetsPage = () => {
  const { pets, petsLoading, petsError, refetchPets, breeds, species } = useAppData()

  const renderContent = () => {
    if (petsLoading && pets.length === 0) {
      return (
        <div className="flex justify-center py-16">
          <Loading size="large" label="Carregando pets" />
        </div>
      )
    }
    if (petsError) return <ErrorNotice message="Não foi possível carregar seus pets." onRetry={refetchPets} />
    if (pets.length === 0) {
      return (
        <EmptyState
          title="Nenhum pet cadastrado"
          description="Cadastre seu primeiro pet para acompanhar vacinas, consultas e a rotina de cuidados."
          action={
            <Link to="/pets/novo" className={addPetClasses}>
              <Icon name="plus" className="h-4 w-4" />
              Adicionar pet
            </Link>
          }
        />
      )
    }

    return (
      <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {pets.map((pet) => {
          const { breedName, speciesName } = describeBreed(pet, breeds, species)
          const details = [
            speciesName,
            genderLabel[pet.gender],
            formatPetAge(pet.birth_date),
            pet.is_neutered ? 'Castrado' : null,
          ].filter(Boolean)

          return (
            <li key={pet.id} className="flex flex-col rounded-3xl border border-light-purple/40 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-warning-main text-warning-dark">
                  <Icon name="paw" className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-medium text-black">{pet.name}</h2>
                  <p className="truncate text-sm text-black/60">{breedName ?? 'Raça não informada'}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-black/60">{details.join(' · ')}</p>
              <div className="mt-5 flex gap-2">
                <Link
                  to={petTabPath(pet.id)}
                  className="flex-1 rounded-xl bg-light-purple/40 px-3 py-2 text-center text-sm font-medium text-dark-purple transition hover:bg-light-purple/60"
                >
                  Ver ficha
                </Link>
                <Link
                  to={`/pets/${pet.id}/editar`}
                  className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-black transition hover:bg-light-purple/20"
                >
                  <Icon name="pencil" className="h-4 w-4" />
                  Editar
                </Link>
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Seus pets"
        title="Meus pets"
        description="Cadastre e edite os pets que você acompanha."
        action={
          pets.length > 0 && (
            <Link to="/pets/novo" className={addPetClasses}>
              <Icon name="plus" className="h-4 w-4" />
              Adicionar pet
            </Link>
          )
        }
      />
      {renderContent()}
    </>
  )
}

export default PetsPage
