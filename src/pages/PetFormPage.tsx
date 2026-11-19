import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import { createPet, deletePet, updatePet } from '../api/pets'
import Button from '../components/Button'
import ErrorNotice from '../components/ErrorNotice'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import PageHeader from '../components/PageHeader'
import PetForm from '../components/PetForm'
import { useAppData } from '../hooks/useAppData'
import type { PetInput } from '../types'
import { petTabPath } from './pet-detail/tabs'

/** Cadastro (/pets/novo) e edição (/pets/:petId/editar) de pet. */
const PetFormPage = () => {
  const { petId } = useParams()
  const navigate = useNavigate()
  const {
    pets,
    petsLoading,
    petsError,
    refetchPets,
    refetchUpcoming,
    species,
    breeds,
    catalogsLoading,
    catalogsError,
    refetchCatalogs,
    selectPet,
  } = useAppData()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const isEditing = petId !== undefined
  const pet = isEditing ? (pets.find((item) => String(item.id) === petId) ?? null) : null
  const waitingForPet = isEditing && petsLoading && !pet
  const waitingForCatalogs = catalogsLoading && breeds.length === 0

  const handleSubmit = async (input: PetInput) => {
    setSubmitError(null)
    try {
      const saved = pet ? await updatePet(pet.id, input) : await createPet(input)
      refetchPets()
      refetchUpcoming()
      selectPet(saved.id)
      navigate(petTabPath(saved.id))
    } catch (error) {
      setSubmitError(getErrorMessage(error))
    }
  }

  const handleDelete = async () => {
    if (!pet) return
    if (!window.confirm(`Excluir ${pet.name}? Todo o histórico do pet também será apagado. Esta ação não pode ser desfeita.`)) {
      return
    }
    setIsDeleting(true)
    setSubmitError(null)
    try {
      await deletePet(pet.id)
      refetchPets()
      refetchUpcoming()
      navigate('/pets')
    } catch (error) {
      setSubmitError(getErrorMessage(error))
      setIsDeleting(false)
    }
  }

  const renderBody = () => {
    if (waitingForPet || waitingForCatalogs) {
      return (
        <div className="flex justify-center py-16">
          <Loading size="large" label="Carregando formulário" />
        </div>
      )
    }
    if (catalogsError && breeds.length === 0) {
      return <ErrorNotice message="Não foi possível carregar as espécies e raças." onRetry={refetchCatalogs} />
    }
    if (isEditing && petsError && !pet) {
      return <ErrorNotice message="Não foi possível carregar o pet." onRetry={refetchPets} />
    }
    if (isEditing && !pet) {
      return (
        <ErrorNotice message="Não encontramos este pet. Ele pode ter sido excluído." />
      )
    }

    return (
      <div className="rounded-3xl border border-light-purple/40 bg-white p-5 shadow-sm sm:p-8">
        <PetForm
          key={pet?.id ?? 'novo'}
          pet={pet}
          species={species}
          breeds={breeds}
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          submitLabel={pet ? 'Salvar alterações' : 'Cadastrar pet'}
          submitError={submitError}
        />
        {pet && (
          <div className="mt-8 flex flex-col gap-3 border-t border-light-purple/40 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-medium text-black">Excluir pet</h2>
              <p className="text-sm text-black/60">Remove o pet e todo o histórico de cuidados.</p>
            </div>
            <Button variant="danger" onClick={handleDelete} isLoading={isDeleting}>
              Excluir pet
            </Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-3xl">
      <Link
        to={pet ? petTabPath(pet.id) : '/pets'}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-black/60 hover:text-black"
      >
        <Icon name="arrowLeft" className="h-4 w-4" />
        {pet ? `Voltar para ${pet.name}` : 'Voltar para meus pets'}
      </Link>
      <PageHeader
        eyebrow={isEditing ? 'Editar pet' : 'Novo pet'}
        title={pet ? `Editar ${pet.name}` : isEditing ? 'Editar pet' : 'Adicionar pet'}
        description="Nome, espécie, raça e sexo são obrigatórios. A data de nascimento serve para calcular a idade."
      />
      {renderBody()}
    </div>
  )
}

export default PetFormPage
