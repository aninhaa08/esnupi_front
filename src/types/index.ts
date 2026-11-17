export type Gender = 'M' | 'F'

export interface Pet {
  id: number
  user_id: number
  breed_id: number
  name: string
  birth_date: string | null // data ISO: "2021-05-30"
  gender: Gender
  is_neutered: boolean
}

export interface WeightEntry {
  id: number
  pet_id: number
  weight_kg: string
  measurement_date: string
}

export interface ServiceProvider {
  id: number
  name: string
  service_type: string
  phone: string | null
}

export interface Vaccine {
  id: number
  species_id: number | null
  name: string
}

export interface Medication {
  id: number
  name: string
  category: string | null
}

export interface VaccineRecord {
  id: number
  pet_id: number
  vaccine_id: number
  provider_id: number | null
  administered_date: string
  next_dose_date: string | null
}

export interface MedicationRecord {
  id: number
  pet_id: number
  medication_id: number
  dosage: string
  administration_date: string
  next_dose_date: string | null
}

export interface VetVisit {
  id: number
  pet_id: number
  provider_id: number | null
  visit_date: string
  reason: string
  diagnosis: string | null
}

export interface GroomingRecord {
  id: number
  pet_id: number
  provider_id: number | null
  service_type: string
  service_date: string
  next_appointment_date: string | null
}

export interface Diet {
  id: number
  pet_id: number
  food_description: string
  daily_amount: string | null
  start_date: string
  end_date: string | null
}
/* ---------------------------------------------------------------------------
 * Tipos do F1 (auth, catálogos, pets e próximos compromissos).
 * Os caminhos e formatos abaixo são a proposta do front para o contrato da API;
 * confirmar no kickoff e ajustar junto com o back (B1.2, B1.3 e B3.1).
 * ------------------------------------------------------------------------- */

export interface User {
  id: number
  name: string
  email: string
}

/** Resposta de POST /api/auth/login e POST /api/auth/register. */
export interface AuthResponse {
  access_token: string
  user: User
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

/** GET /api/species (catálogo, sem autenticação). */
export interface Species {
  id: number
  name: string
}

/** GET /api/breeds (catálogo, sem autenticação). */
export interface Breed {
  id: number
  species_id: number
  name: string
}

/** Corpo de POST /api/pets e PUT /api/pets/:id. */
export type PetInput = Pick<Pet, 'name' | 'breed_id' | 'birth_date' | 'gender' | 'is_neutered'>

/** Origem de cada compromisso no endpoint de próximos compromissos (B1.3). */
export type UpcomingKind = 'vaccine' | 'medication' | 'grooming'

/**
 * Item de GET /api/upcoming: junta next_dose_date (vacinas e medicamentos)
 * e next_appointment_date (banho e tosa) de todos os pets do usuário,
 * incluindo os já vencidos, ordenados por due_date.
 */
export interface UpcomingEvent {
  kind: UpcomingKind
  record_id: number
  pet_id: number
  pet_name: string
  title: string // nome da vacina, do medicamento ou do serviço
  due_date: string // data ISO: "2026-11-20"
  provider_name: string | null
}
