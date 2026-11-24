import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Breed, Gender, Pet, PetInput, Species } from '../types'
import Button from './Button'
import Input from './Input'
import Select from './Select'

interface PetFormProps {
  pet: Pet | null
  species: Species[]
  breeds: Breed[]
  onSubmit: (input: PetInput) => Promise<void>
  onCancel: () => void
  submitLabel: string
  /** Erro vindo do servidor ao salvar. */
  submitError?: string | null
}

interface FormState {
  name: string
  speciesId: string
  breedId: string
  birthDate: string
  gender: Gender | ''
  isNeutered: boolean
}

type FieldErrors = Partial<Record<'name' | 'speciesId' | 'breedId' | 'birthDate' | 'gender', string>>

const todayIso = () => {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

function initialState(pet: Pet | null, breeds: Breed[]): FormState {
  const breed = pet ? breeds.find((item) => item.id === pet.breed_id) : undefined
  return {
    name: pet?.name ?? '',
    speciesId: breed ? String(breed.species_id) : '',
    breedId: pet ? String(pet.breed_id) : '',
    birthDate: pet?.birth_date?.slice(0, 10) ?? '',
    gender: pet?.gender ?? '',
    isNeutered: pet?.is_neutered ?? false,
  }
}

function validate(values: FormState): FieldErrors {
  const errors: FieldErrors = {}
  if (!values.name.trim()) errors.name = 'Informe o nome do pet.'
  if (!values.speciesId) errors.speciesId = 'Escolha a espécie.'
  if (!values.breedId) errors.breedId = 'Escolha a raça.'
  if (values.birthDate && values.birthDate > todayIso()) errors.birthDate = 'A data de nascimento não pode ser no futuro.'
  if (!values.gender) errors.gender = 'Escolha o sexo do pet.'
  return errors
}

/** Formulário de cadastro e edição de pet, com seleção espécie -> raça. */
const PetForm = ({ pet, species, breeds, onSubmit, onCancel, submitLabel, submitError }: PetFormProps) => {
  const [values, setValues] = useState<FormState>(() => initialState(pet, breeds))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  const speciesOptions = species.map((item) => ({ value: String(item.id), label: item.name }))
  const breedOptions = breeds
    .filter((item) => String(item.species_id) === values.speciesId)
    .map((item) => ({ value: String(item.id), label: item.name }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))

  const set = <K extends keyof FormState>(field: K, value: FormState[K]) =>
    setValues((current) => ({ ...current, [field]: value }))

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setIsSaving(true)
    try {
      await onSubmit({
        name: values.name.trim(),
        breed_id: Number(values.breedId),
        birth_date: values.birthDate || null,
        gender: values.gender as Gender,
        is_neutered: values.isNeutered,
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Input
        label="Nome"
        value={values.name}
        onChange={(event) => set('name', event.target.value)}
        error={errors.name}
        maxLength={80}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label="Espécie"
          placeholder="Selecione a espécie"
          options={speciesOptions}
          value={values.speciesId}
          onChange={(event) => setValues((current) => ({ ...current, speciesId: event.target.value, breedId: '' }))}
          error={errors.speciesId}
        />
        <Select
          label="Raça"
          placeholder={values.speciesId ? 'Selecione a raça' : 'Escolha a espécie primeiro'}
          options={breedOptions}
          value={values.breedId}
          onChange={(event) => set('breedId', event.target.value)}
          disabled={!values.speciesId}
          error={errors.breedId}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Data de nascimento (opcional)"
          type="date"
          max={todayIso()}
          value={values.birthDate}
          onChange={(event) => set('birthDate', event.target.value)}
          error={errors.birthDate}
        />
        <Select
          label="Sexo"
          placeholder="Selecione"
          options={[
            { value: 'M', label: 'Macho' },
            { value: 'F', label: 'Fêmea' },
          ]}
          value={values.gender}
          onChange={(event) => set('gender', event.target.value as Gender | '')}
          error={errors.gender}
        />
      </div>

      <label className="flex items-center gap-3 text-sm text-black">
        <input
          type="checkbox"
          checked={values.isNeutered}
          onChange={(event) => set('isNeutered', event.target.checked)}
          className="h-4 w-4 rounded border-dark-blue/60 accent-dark-green"
        />
        Pet castrado
      </label>

      {submitError && (
        <p role="alert" className="rounded-xl border border-danger-main bg-danger-light p-3 text-sm text-black">
          {submitError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel} disabled={isSaving}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

export default PetForm
