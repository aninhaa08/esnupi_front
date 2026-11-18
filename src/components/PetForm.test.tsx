import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Breed, Pet, Species } from '../types'
import PetForm from './PetForm'

const species: Species[] = [
  { id: 1, name: 'Cachorro' },
  { id: 2, name: 'Gato' },
]

const breeds: Breed[] = [
  { id: 10, species_id: 1, name: 'Golden Retriever' },
  { id: 11, species_id: 1, name: 'Beagle' },
  { id: 20, species_id: 2, name: 'Siamês' },
]

const renderForm = (pet: Pet | null = null) => {
  const onSubmit = vi.fn().mockResolvedValue(undefined)
  render(
    <PetForm
      pet={pet}
      species={species}
      breeds={breeds}
      onSubmit={onSubmit}
      onCancel={vi.fn()}
      submitLabel="Cadastrar pet"
    />,
  )
  return { onSubmit }
}

describe('PetForm', () => {
  it('libera a raça só depois da espécie e filtra pelas raças dela', async () => {
    const user = userEvent.setup()
    renderForm()

    const breedSelect = screen.getByLabelText('Raça')
    expect(breedSelect).toBeDisabled()

    await user.selectOptions(screen.getByLabelText('Espécie'), '2')

    expect(breedSelect).toBeEnabled()
    const options = within(breedSelect).getAllByRole('option').map((option) => option.textContent)
    expect(options).toEqual(['Selecione a raça', 'Siamês'])
  })

  it('envia o payload no formato da API', async () => {
    const user = userEvent.setup()
    const { onSubmit } = renderForm()

    await user.type(screen.getByLabelText('Nome'), ' Thor ')
    await user.selectOptions(screen.getByLabelText('Espécie'), '1')
    await user.selectOptions(screen.getByLabelText('Raça'), '10')
    await user.selectOptions(screen.getByLabelText('Sexo'), 'M')
    await user.click(screen.getByLabelText('Pet castrado'))
    await user.click(screen.getByRole('button', { name: 'Cadastrar pet' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Thor',
      breed_id: 10,
      birth_date: null,
      gender: 'M',
      is_neutered: true,
    })
  })

  it('mostra os erros de validação e não envia', async () => {
    const user = userEvent.setup()
    const { onSubmit } = renderForm()

    await user.click(screen.getByRole('button', { name: 'Cadastrar pet' }))

    expect(screen.getByText('Informe o nome do pet.')).toBeInTheDocument()
    expect(screen.getByText('Escolha a espécie.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('na edição, preenche a espécie a partir da raça do pet', () => {
    renderForm({
      id: 1,
      user_id: 1,
      breed_id: 11,
      breed_name: 'Beagle',
      name: 'Bolt',
      birth_date: '2022-01-15',
      gender: 'M',
      is_neutered: false,
    })

    expect(screen.getByLabelText('Nome')).toHaveValue('Bolt')
    expect(screen.getByLabelText('Espécie')).toHaveValue('1')
    expect(screen.getByLabelText('Raça')).toHaveValue('11')
    expect(screen.getByLabelText(/Data de nascimento/)).toHaveValue('2022-01-15')
  })
})
