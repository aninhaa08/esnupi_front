import { api } from './client'
import type { Pet, PetInput } from '../types'

export const createPet = (input: PetInput) =>
  api<Pet>('/pets', { method: 'POST', body: JSON.stringify(input) })

export const updatePet = (id: number, input: PetInput) =>
  api<Pet>(`/pets/${id}`, { method: 'PUT', body: JSON.stringify(input) })

export const deletePet = (id: number) => api<void>(`/pets/${id}`, { method: 'DELETE' })
