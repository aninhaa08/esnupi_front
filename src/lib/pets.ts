import type { Breed, Pet, Species } from '../types'
import { formatPetAge } from './dates'

export const genderLabel = { M: 'Macho', F: 'Fêmea' } as const

export function describeBreed(pet: Pet, breeds: Breed[], species: Species[]) {
  const breed = breeds.find((item) => item.id === pet.breed_id)
  const speciesName = breed ? species.find((item) => item.id === breed.species_id)?.name : undefined
  return { breedName: breed?.name ?? pet.breed_name, speciesName: speciesName ?? null }
}

/** "Golden Retriever · 3 anos" (omite o que não houver). */
export function petSubtitle(pet: Pet, breeds: Breed[]): string {
  const breedName = breeds.find((item) => item.id === pet.breed_id)?.name ?? pet.breed_name
  return [breedName, formatPetAge(pet.birth_date)].filter(Boolean).join(' · ')
}

/** Iniciais para avatar: "Maria Rodrigues" -> "MR". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0].charAt(0)
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : ''
  return `${first}${last}`.toUpperCase()
}
